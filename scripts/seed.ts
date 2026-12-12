import fs from 'fs';
import { parse } from 'csv-parse/sync';
import { getDb, COMPETITOR_STAGE, DEFAULT_STAGE } from '../lib/db';
import { COLS } from '../lib/columns';
import { authOff } from '../lib/authmode';
import { hashPw } from '../lib/password';
import { tierOf, sumScore, DEFAULT_THRESHOLDS } from '../lib/score';

const file = process.argv.slice(2).find(a => !a.startsWith('--')) || 'data/master_companies_clean.csv';
const rows = parse(fs.readFileSync(file), { columns: true, bom: true, skip_empty_lines: true }) as Record<string, string>[];
const db = getDb();
if (process.argv.includes('--if-empty') && (db.prepare('SELECT COUNT(*) n FROM leads').get() as any).n > 0) { console.log('Database already seeded — skipping.'); process.exit(0); }
const th = DEFAULT_THRESHOLDS;
db.prepare(`INSERT OR IGNORE INTO settings(key,value) VALUES ('thresholds', ?)`).run(JSON.stringify(th));
const adminUser = process.env.CRM_USER || 'admin', adminPw = process.env.CRM_PASSWORD || (process.env.NODE_ENV === 'production' ? '' : 'admin');
if (adminPw || authOff()) db.prepare(`INSERT INTO users(id,name,email,role,password_hash) VALUES (1,'Admin',?,'admin',?) ON CONFLICT(id) DO UPDATE SET email=excluded.email, password_hash=COALESCE(users.password_hash, excluded.password_hash)`).run(adminUser, adminPw ? hashPw(adminPw) : null);
else console.warn('CRM_PASSWORD is not set: no admin user was created');

const names = [...COLS.map(c => c[1]), 'score', 'imported_score', 'tier', 'stage', 'raw'];
const sql = `INSERT INTO leads (${names.join(',')}) VALUES (${names.map(n => '@' + n).join(',')})
ON CONFLICT(place_id) DO UPDATE SET ${names.filter(n => n !== 'place_id' && n !== 'stage' && n !== 'verification' && n !== 'evidence_url').map(n => `${n}=excluded.${n}`).join(',')},
verification = CASE WHEN leads.verification = 'Audited' THEN leads.verification ELSE excluded.verification END,
evidence_url = CASE WHEN leads.verification = 'Audited' THEN leads.evidence_url ELSE excluded.evidence_url END,
stage = CASE WHEN excluded.is_competitor = 1 THEN '${COMPETITOR_STAGE}' ELSE leads.stage END, updated_at = datetime('now')`;
const up = db.prepare(sql);
const tx = db.transaction(() => {
  for (const r of rows) {
    const o: Record<string, any> = {};
    for (const [c, f, t] of COLS) {
      const v = (r[c] ?? '').trim();
      o[f] = t === 'b' ? (v === 'Yes' ? 1 : 0) : t === 'n' ? (v === '' ? null : Number(v)) : v;
    }
    o.score = sumScore(o);                       // recomputed from stored components (Rule 5)
    o.imported_score = Number(r['Lead_Score_100']) || null;
    o.tier = tierOf(o.score, th);
    o.stage = o.is_competitor ? COMPETITOR_STAGE : DEFAULT_STAGE;
    o.raw = JSON.stringify(r);                   // full source row incl. unmapped columns
    up.run(o);
  }
});
tx();
const n = (db.prepare('SELECT COUNT(*) n FROM leads').get() as any).n;
const mismatch = (db.prepare('SELECT COUNT(*) n FROM leads WHERE score <> imported_score').get() as any).n;
console.log(`Seeded ${rows.length} rows -> ${n} leads in DB. Score mismatches vs CSV: ${mismatch}`);
db.pragma('wal_checkpoint(TRUNCATE)');
db.close();
