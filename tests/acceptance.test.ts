import { describe, it, expect, beforeAll } from 'vitest';
import { getDb, COMPETITOR_STAGE } from '../lib/db';
import { count, groupCount, outreachCandidates, outreachQueue, auditQueue } from '../lib/queries';
import { filterLeads, withHay, emptyFilters, Lead } from '../lib/filter';
import { execSync } from 'child_process';
beforeAll(() => { getDb(); });
const tier = (t: string) => count(`tier='${t}'`);
describe('seed acceptance', () => {
  it('counts', () => {
    expect(count()).toBe(1482);
    expect(getDb().prepare('SELECT COUNT(DISTINCT place_id) n FROM leads').get()).toEqual({ n: 1482 });
    expect(count(`country='Saudi Arabia'`)).toBe(1173);
    expect(count(`country='Qatar'`)).toBe(309);
  });
  it('tiers', () => {
    expect([tier('High'), tier('Medium'), tier('Low'), tier('Below 40')]).toEqual([1, 228, 921, 332]);
  });
  it('competitors are locked and never in any outreach query', () => {
    expect(count('is_competitor=1')).toBe(28);
    expect(count(`is_competitor=1 AND stage='${COMPETITOR_STAGE}'`)).toBe(28);
    for (const q of [outreachCandidates(), outreachQueue(), auditQueue()]) expect(q.some(l => l.is_competitor === 1)).toBe(false);
    expect(() => getDb().prepare(`UPDATE leads SET stage='Outreach Ready' WHERE is_competitor=1`).run()).toThrow(/locked/);
  });
  it('duplicates, contact flags', () => {
    expect(count('possible_dup=1')).toBe(203);
    expect(getDb().prepare(`SELECT COUNT(DISTINCT dup_group) n FROM leads WHERE possible_dup=1`).get()).toEqual({ n: 85 });
    expect([count('has_phone=1'), count('has_website=1'), count('has_email=1')]).toEqual([1371, 1100, 158]);
  });
  it('place_id unique at DB level', () => {
    const pid = (getDb().prepare('SELECT place_id p FROM leads LIMIT 1').get() as any).p;
    expect(() => getDb().prepare(`INSERT INTO leads (place_id,score,tier,stage) VALUES (?,0,'x','x')`).run(pid)).toThrow();
  });
  it('seed is idempotent', () => {
    execSync('npx tsx scripts/seed.ts', { stdio: 'pipe' });
    expect(count()).toBe(1482);
    expect(groupCount('country').length).toBe(2);
  });
  it('filters 1,482 rows in < 200 ms', () => {
    const all = (getDb().prepare('SELECT * FROM leads').all() as Lead[]).map(withHay);
    const t0 = performance.now();
    const r = filterLeads(all, { ...emptyFilters(), q: 'valve', country: ['Qatar'], flags: ['has_phone'] });
    expect(performance.now() - t0).toBeLessThan(200);
    expect(r.length).toBeGreaterThan(0);
  });
});
