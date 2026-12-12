import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import { COLS } from './columns';
export const COMPETITOR_STAGE = 'Closed - Competitor (Do Not Pitch)';
export const DEFAULT_STAGE = 'New - Uncontacted';
const ddl = COLS.map(([, f, t]) =>
  f === 'place_id' ? 'place_id TEXT NOT NULL UNIQUE' : `${f} ${t === 't' ? 'TEXT' : t === 'n' ? 'REAL' : 'INTEGER'}`).join(',\n  ');
const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT UNIQUE, role TEXT NOT NULL DEFAULT 'sales');
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS leads (
  id INTEGER PRIMARY KEY,
  ${ddl},
  score INTEGER NOT NULL, imported_score INTEGER, tier TEXT NOT NULL,
  stage TEXT NOT NULL, owner_id INTEGER REFERENCES users(id), raw TEXT,
  created_at TEXT DEFAULT (datetime('now')), updated_at TEXT DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS ix_leads_country ON leads(country);
CREATE INDEX IF NOT EXISTS ix_leads_tier ON leads(tier);
CREATE INDEX IF NOT EXISTS ix_leads_dup ON leads(dup_group);
-- Field-level history (phone/email/website edits need a source note) + general audit log
CREATE TABLE IF NOT EXISTS field_changes (id INTEGER PRIMARY KEY, lead_id INTEGER NOT NULL REFERENCES leads(id), field TEXT NOT NULL,
  old_value TEXT, new_value TEXT, source_note TEXT NOT NULL, user_id INTEGER REFERENCES users(id), at TEXT DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS audit_log (id INTEGER PRIMARY KEY, user_id INTEGER REFERENCES users(id), entity TEXT NOT NULL, entity_id INTEGER,
  action TEXT NOT NULL, detail TEXT, at TEXT DEFAULT (datetime('now')));
-- Rule 1 enforced in the database: a competitor's stage can never leave the locked value.
CREATE TRIGGER IF NOT EXISTS lock_competitor_stage BEFORE UPDATE OF stage ON leads
WHEN OLD.is_competitor = 1 AND NEW.stage <> '${COMPETITOR_STAGE}'
BEGIN SELECT RAISE(ABORT, 'Competitor stage is locked (Do Not Pitch)'); END;
-- Rule 3: Customer/Partner stages need an evidence note (stored in audit_log detail).
CREATE TRIGGER IF NOT EXISTS lock_competitor_insert BEFORE INSERT ON leads
WHEN NEW.is_competitor = 1 AND NEW.stage <> '${COMPETITOR_STAGE}'
BEGIN SELECT RAISE(ABORT, 'Competitor must start in locked stage'); END;
`;
let db: Database.Database | null = null;
export function getDb(): Database.Database {
  if (db) return db;
  let file = process.env.CRM_DB || path.join(process.cwd(), 'data', 'crm.db');
  if (process.env.VERCEL && !process.env.CRM_DB) { // read-only deploy: work on a temporary copy of the bundled DB
    const tmp = '/tmp/crm.db';
    if (!fs.existsSync(tmp)) fs.copyFileSync(file, tmp);
    file = tmp;
  }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  db = new Database(file);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  db.exec(SCHEMA);
  db.exec(EXTRA);
  try { db.exec('ALTER TABLE leads ADD COLUMN merged_into TEXT'); } catch { /* already added */ }
  try { db.exec('ALTER TABLE users ADD COLUMN password_hash TEXT'); } catch { /* already added */ }
  return db;
}

const EXTRA = `
CREATE TABLE IF NOT EXISTS audits (id INTEGER PRIMARY KEY, lead_id INTEGER NOT NULL REFERENCES leads(id), checklist TEXT NOT NULL,
  evidence_url TEXT NOT NULL, user_id INTEGER, at TEXT DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS notes (id INTEGER PRIMARY KEY, lead_id INTEGER NOT NULL REFERENCES leads(id), body TEXT NOT NULL, user_id INTEGER, at TEXT DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS tasks (id INTEGER PRIMARY KEY, lead_id INTEGER NOT NULL REFERENCES leads(id), title TEXT NOT NULL, due TEXT, done INTEGER DEFAULT 0, user_id INTEGER, at TEXT DEFAULT (datetime('now')));
CREATE TRIGGER IF NOT EXISTS no_competitor_tasks BEFORE INSERT ON tasks WHEN (SELECT is_competitor FROM leads WHERE id=NEW.lead_id)=1
BEGIN SELECT RAISE(ABORT,'Competitors cannot have tasks (Do Not Pitch)'); END;
CREATE TABLE IF NOT EXISTS dup_decisions (id INTEGER PRIMARY KEY, dup_group TEXT NOT NULL, decision TEXT NOT NULL, primary_lead TEXT,
  note TEXT, user_id INTEGER, at TEXT DEFAULT (datetime('now')));
`;
