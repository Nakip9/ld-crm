import { getDb } from './db';
/** Every outreach/task/queue query goes through here: competitors are excluded at the SQL level (Rule 1). */
const SAFE = `is_competitor = 0 AND merged_into IS NULL AND stage NOT LIKE 'Closed%' AND stage NOT IN ('Lost','Disqualified')`;
export const outreachCandidates = () => getDb().prepare(`SELECT * FROM leads WHERE ${SAFE}`).all() as any[];
export const outreachQueue = () => getDb().prepare(`SELECT * FROM leads WHERE ${SAFE} AND stage = 'Outreach Ready' ORDER BY score DESC`).all() as any[];
export const auditQueue = () => getDb().prepare(`SELECT * FROM leads WHERE ${SAFE} AND verification <> 'Verified' ORDER BY score DESC`).all() as any[];
export const groupCount = (col: string, where = '1=1') => {
  if (!/^[a-z_]+$/.test(col)) throw new Error('bad column');
  return getDb().prepare(`SELECT ${col} AS k, COUNT(*) AS n FROM leads WHERE ${where} GROUP BY ${col} ORDER BY n DESC`).all() as { k: string; n: number }[];
};
export const count = (where = '1=1') => (getDb().prepare(`SELECT COUNT(*) n FROM leads WHERE ${where}`).get() as { n: number }).n;
export const tasksDue = () => getDb().prepare(`SELECT t.id,t.title,t.due,l.name,l.lead_id FROM tasks t JOIN leads l ON l.id=t.lead_id
  WHERE t.done=0 AND l.is_competitor=0 AND l.merged_into IS NULL ORDER BY (t.due IS NULL), t.due LIMIT 6`).all() as any[];
