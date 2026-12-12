import { getT } from '../../lib/lang';
import DupGroup from '../../components/DupGroup';
import { getDb } from '../../lib/db';
export const dynamic = 'force-dynamic';
export default async function Dups() {
  const t = await getT();
  const db = getDb();
  const groups = db.prepare(`SELECT dup_group g FROM leads WHERE possible_dup=1 AND dup_group<>'' AND dup_group NOT IN (SELECT dup_group FROM dup_decisions) GROUP BY dup_group ORDER BY dup_group`).all() as any[];
  const done = (db.prepare('SELECT COUNT(*) n FROM dup_decisions').get() as any).n;
  return (<><h1>{t("Duplicate Center")}</h1>
    <p className="sub">{t('{g} groups to review · {d} decided. Nothing merges automatically.',{g:groups.length,d:done})}</p>
    {groups.slice(0, 20).map(g => <DupGroup key={g.g} group={g.g} members={db.prepare('SELECT * FROM leads WHERE dup_group=? ORDER BY score DESC').all(g.g) as any[]} />)}</>);
}
