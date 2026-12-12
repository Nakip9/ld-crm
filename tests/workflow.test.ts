import { describe, it, expect, beforeAll } from 'vitest';
import { execSync } from 'child_process';
import os from 'os'; import path from 'path';
let A: typeof import('../lib/actions'), Q: typeof import('../lib/queries'), D: typeof import('../lib/db');
beforeAll(async () => {
  process.env.CRM_DB = path.join(os.tmpdir(), `crm-test-${Date.now()}.db`);   // never touches the real DB
  execSync('npx tsx scripts/seed.ts', { env: process.env, stdio: 'pipe' });
  A = await import('../lib/actions'); Q = await import('../lib/queries'); D = await import('../lib/db');
});
const one = (w: string) => D.getDb().prepare(`SELECT * FROM leads WHERE ${w} LIMIT 1`).get() as any;
describe('workflow rules', () => {
  it('competitor stage cannot change', () => { const c = one('is_competitor=1'); expect(() => A.setStage(c.lead_id, 'Outreach Ready')).toThrow(/locked/); });
  it('Won/Partner needs evidence note', () => {
    const l = one('is_competitor=0'); expect(() => A.setStage(l.lead_id, 'Won/Partner')).toThrow(/evidence/);
    A.setStage(l.lead_id, 'Won/Partner', 'Signed agreement #123'); expect(one(`lead_id='${l.lead_id}'`).stage).toBe('Won/Partner');
  });
  it('audit needs evidence URL, then sets verification + history', () => {
    const l = one(`is_competitor=0 AND verification<>'Verified' AND stage='New - Uncontacted'`);
    const a = { site: true, fit: true, brands: '', competing: '', vendorList: false, branches: '', emailConfirmed: false, notes: '' };
    expect(() => A.completeAudit(l.lead_id, { ...a, evidenceUrl: '' })).toThrow();
    A.completeAudit(l.lead_id, { ...a, evidenceUrl: 'https://example.com/x' });
    const r = one(`lead_id='${l.lead_id}'`); expect([r.verification, r.stage]).toEqual(['Audited', 'Qualified']);
    expect((D.getDb().prepare('SELECT COUNT(*) n FROM field_changes WHERE lead_id=?').get(l.id) as any).n).toBe(2);
  });
  it('merge keeps all rows and hides merged record from queues', () => {
    const g = (D.getDb().prepare(`SELECT dup_group g FROM leads WHERE possible_dup=1 GROUP BY dup_group LIMIT 1`).get() as any).g;
    const m = D.getDb().prepare('SELECT lead_id FROM leads WHERE dup_group=?').all(g) as any[];
    expect(() => A.decideDup(g, 'merge')).toThrow();
    A.decideDup(g, 'merge', m[0].lead_id);
    expect((D.getDb().prepare('SELECT COUNT(*) n FROM leads').get() as any).n).toBe(1482);
    expect(Q.outreachCandidates().some(x => x.lead_id === m[1].lead_id)).toBe(false);
  });
  it('threshold change recomputes tiers', () => {
    A.setThresholds(90, 60, 40); expect(Q.count(`tier='High'`)).toBe(0);
    expect(() => A.setThresholds(50, 60, 40)).toThrow();
  });
});

describe('phase 2 rules', () => {
  it('contact edit needs a source note and writes history', () => {
    const l = one('is_competitor=0 AND has_email=0');
    expect(() => A.editContact(l.lead_id, 'email', 'a@b.com', '')).toThrow(/source/);
    A.editContact(l.lead_id, 'email', 'a@b.com', 'Company website footer');
    const r = one(`lead_id='${l.lead_id}'`); expect([r.email, r.has_email]).toEqual(['a@b.com', 1]);
    expect(D.getDb().prepare(`SELECT source_note s FROM field_changes WHERE lead_id=? AND field='email'`).get(l.id)).toEqual({ s: 'Company website footer' });
    expect(() => A.editContact(l.lead_id, 'name', 'x', 'y')).toThrow();
  });
  it('competitors cannot have tasks (action and DB trigger); normal leads can', () => {
    const c = one('is_competitor=1'), n = one('is_competitor=0');
    expect(() => A.addTask(c.lead_id, 'Call', '')).toThrow(/Competitors/);
    expect(() => D.getDb().prepare(`INSERT INTO tasks(lead_id,title) VALUES (?, 'x')`).run(c.id)).toThrow(/Competitors/);
    A.addTask(n.lead_id, 'Call', '2026-12-20'); expect(Q.tasksDue().some(t => t.lead_id === n.lead_id)).toBe(true);
  });
  it('bulk skips competitors and Won/Partner', () => {
    const c = one('is_competitor=1'), ids = (D.getDb().prepare('SELECT lead_id FROM leads WHERE is_competitor=0 LIMIT 3').all() as any[]).map(x => x.lead_id);
    expect(A.bulk([...ids, c.lead_id], { stage: 'Qualified' })).toEqual({ done: 3, skipped: 1 });
    expect(A.bulk(ids, { stage: 'Won/Partner' }).done).toBe(0);
    expect(one(`lead_id='${c.lead_id}'`).stage).toBe(D.COMPETITOR_STAGE);
  });
  it('passwords hash and verify; only admins add users', async () => {
    const P = await import('../lib/password'); const h = P.hashPw('S3cret-pass');
    expect([P.checkPw('S3cret-pass', h), P.checkPw('wrong', h), h.includes('S3cret')]).toEqual([true, false, false]);
    expect(() => A.addUser({ role: 'sales' }, 'X', 'x', 'longenough1', 'sales')).toThrow(/Admin/);
    A.addUser({ role: 'admin' }, 'Anna', 'anna', 'longenough1', 'sales');
    expect(() => A.addUser({ role: 'admin' }, 'Anna', 'anna', 'short', 'sales')).toThrow(/8/);
  });
});
