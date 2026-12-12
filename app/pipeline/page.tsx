import { getT } from '../../lib/lang';
import Kanban from '../../components/Kanban';
import { getDb } from '../../lib/db';
import { STAGES } from '../../lib/actions';
export const dynamic = 'force-dynamic';
export default async function Pipeline() {
  const t = await getT();
  const db = getDb();
  const cols = STAGES.map(stage => ({ stage,
    n: (db.prepare('SELECT COUNT(*) n FROM leads WHERE stage=? AND is_competitor=0 AND merged_into IS NULL').get(stage) as any).n,
    cards: db.prepare('SELECT lead_id,name,city,score,tier FROM leads WHERE stage=? AND is_competitor=0 AND merged_into IS NULL ORDER BY score DESC LIMIT 30').all(stage) as any[] }));
  return (<><h1>{t("Pipeline")}</h1>
    <p className="sub">{t("Moving a card only records what you did — the app never sends messages. Won/Partner needs an evidence note. Competitors never appear here.")}</p>
    <Kanban cols={cols} /></>);
}
