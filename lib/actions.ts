import { getDb } from './db';
import { tierOf } from './score';
import { hashPw } from './password';
import { STAGES } from './stages';
export { STAGES };
const lead = (id: string) => {
  const l = getDb().prepare('SELECT * FROM leads WHERE lead_id=?').get(id) as any;
  if (!l) throw new Error('Lead not found');
  return l;
};
const log = (u: number, entity: string, eid: number, action: string, detail: unknown) =>
  getDb().prepare('INSERT INTO audit_log(user_id,entity,entity_id,action,detail) VALUES (?,?,?,?,?)').run(u, entity, eid, action, JSON.stringify(detail));

export function setStage(id: string, stage: string, note = '', user = 1) {
  const l = lead(id);
  if (l.is_competitor) throw new Error('Competitor stage is locked (Do Not Pitch)');
  if (!STAGES.includes(stage)) throw new Error('Unknown stage');
  if (stage === 'Won/Partner' && note.trim().length < 5) throw new Error('Won/Partner requires an evidence note');
  getDb().transaction(() => {
    getDb().prepare(`UPDATE leads SET stage=?, updated_at=datetime('now') WHERE id=?`).run(stage, l.id);
    log(user, 'lead', l.id, 'stage', { from: l.stage, to: stage, note });
  })();
}
export type AuditInput = { site: boolean; fit: boolean; brands: string; competing: string; vendorList: boolean; branches: string; emailConfirmed: boolean; evidenceUrl: string; notes: string };
export function completeAudit(id: string, a: AuditInput, user = 1) {
  const l = lead(id);
  if (l.is_competitor) throw new Error('Competitors are not audited for outreach');
  if (!/^https?:\/\//i.test(a.evidenceUrl || '')) throw new Error('Evidence URL (http/https) is required');
  const db = getDb();
  db.transaction(() => {
    db.prepare('INSERT INTO audits(lead_id,checklist,evidence_url,user_id) VALUES (?,?,?,?)').run(l.id, JSON.stringify(a), a.evidenceUrl, user);
    const ch = db.prepare('INSERT INTO field_changes(lead_id,field,old_value,new_value,source_note,user_id) VALUES (?,?,?,?,?,?)');
    ch.run(l.id, 'verification', l.verification, 'Audited', 'Website & Fit Audit checklist', user);
    ch.run(l.id, 'evidence_url', l.evidence_url, a.evidenceUrl, 'Website & Fit Audit checklist', user);
    db.prepare(`UPDATE leads SET verification='Audited', evidence_url=?, updated_at=datetime('now') WHERE id=?`).run(a.evidenceUrl, l.id);
    if (a.fit && ['New - Uncontacted', 'Website & Fit Audit'].includes(l.stage)) db.prepare(`UPDATE leads SET stage='Qualified' WHERE id=?`).run(l.id);
    log(user, 'lead', l.id, 'audit', a);
  })();
}
/** Never automatic: a person picks the decision. Merge keeps every row (merged_into pointer) so history is preserved. */
export function decideDup(group: string, decision: 'separate' | 'merge', primary = '', note = '', user = 1) {
  const db = getDb();
  const m = db.prepare('SELECT lead_id FROM leads WHERE dup_group=?').all(group) as { lead_id: string }[];
  if (m.length < 2) throw new Error('Group not found');
  if (decision === 'merge' && !m.some(x => x.lead_id === primary)) throw new Error('Choose the primary record to keep');
  db.transaction(() => {
    db.prepare('INSERT INTO dup_decisions(dup_group,decision,primary_lead,note,user_id) VALUES (?,?,?,?,?)').run(group, decision, primary || null, note, user);
    if (decision === 'merge') db.prepare('UPDATE leads SET merged_into=? WHERE dup_group=? AND lead_id<>?').run(primary, group, primary);
  })();
}
export function setThresholds(high: number, medium: number, low: number) {
  if (!(high > medium && medium > low && low > 0 && high <= 100)) throw new Error('Thresholds must satisfy 100 ≥ High > Medium > Low > 0');
  const db = getDb(), t = { high, medium, low };
  db.transaction(() => {
    db.prepare(`INSERT INTO settings(key,value) VALUES('thresholds',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value`).run(JSON.stringify(t));
    const u = db.prepare('UPDATE leads SET tier=? WHERE id=?');
    for (const r of db.prepare('SELECT id,score FROM leads').all() as any[]) u.run(tierOf(r.score, t), r.id);
  })();
}

const FIELD: Record<string, string> = { phone: 'has_phone', email: 'has_email', website: 'has_website' };
/** Rule 2: every contact edit needs a source note and is written to the field-level history. */
export function editContact(id: string, field: string, value: string, source: string, user = 1) {
  if (!FIELD[field]) throw new Error('Invalid field');
  if (source.trim().length < 3) throw new Error('A source note is required for contact edits');
  const l = lead(id), v = value.trim(), db = getDb();
  db.transaction(() => {
    db.prepare(`UPDATE leads SET ${field}=?, ${FIELD[field]}=?, updated_at=datetime('now') WHERE id=?`).run(v, v ? 1 : 0, l.id);
    db.prepare('INSERT INTO field_changes(lead_id,field,old_value,new_value,source_note,user_id) VALUES (?,?,?,?,?,?)').run(l.id, field, l[field], v, source.trim(), user);
  })();
}
export function addNote(id: string, body: string, user = 1) {
  if (!body.trim()) throw new Error('Empty note');
  getDb().prepare('INSERT INTO notes(lead_id,body,user_id) VALUES (?,?,?)').run(lead(id).id, body.trim(), user);
}
export function addTask(id: string, title: string, due: string, user = 1) {
  const l = lead(id);
  if (l.is_competitor) throw new Error('Competitors cannot have tasks (Do Not Pitch)');
  if (!title.trim()) throw new Error('Empty task');
  getDb().prepare('INSERT INTO tasks(lead_id,title,due,user_id) VALUES (?,?,?,?)').run(l.id, title.trim(), due || null, user);
}
export const toggleTask = (taskId: number) => getDb().prepare('UPDATE tasks SET done = 1 - done WHERE id=?').run(taskId);
export function bulk(ids: string[], op: { stage?: string; owner?: number | null }, user = 1) {
  let done = 0, skipped = 0;
  for (const id of ids.slice(0, 2000)) {
    try {
      const l = lead(id); if (l.is_competitor) throw 0;
      if (op.stage) { if (op.stage === 'Won/Partner') throw 0; setStage(id, op.stage, '', user); }
      if (op.owner) { getDb().prepare('UPDATE leads SET owner_id=? WHERE id=?').run(op.owner, l.id); log(user, 'lead', l.id, 'owner', { owner: op.owner }); }
      done++;
    } catch { skipped++; }
  }
  return { done, skipped };
}
export function addUser(by: { role: string }, name: string, email: string, password: string, role: string) {
  if (by.role !== 'admin') throw new Error('Admin only');
  if (password.length < 8) throw new Error('Password must be at least 8 characters');
  if (!name.trim() || !email.trim()) throw new Error('Name and username are required');
  getDb().prepare('INSERT INTO users(name,email,role,password_hash) VALUES (?,?,?,?)').run(name.trim(), email.trim(), role === 'admin' ? 'admin' : 'sales', hashPw(password));
}
