import { getT } from '../../lib/lang';
import Link from 'next/link';
import { getDb } from '../../lib/db';
export const dynamic = 'force-dynamic';
export default async function Competitors() {
  const t = await getT();
  const rows = getDb().prepare('SELECT lead_id,name,country,city,website,category,secondary FROM leads WHERE is_competitor=1 ORDER BY name').all() as any[];
  return (<><h1>{t("Competitor intelligence")}</h1>
    <p className="sub">{t('{n} valve / flow-control manufacturers. Reference only — locked “Do Not Pitch”, excluded from every outreach queue, task and export.',{n:rows.length})}</p>
    <div className="card" style={{ overflowX: 'auto' }}><table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
      <thead><tr className="muted" style={{ textAlign: 'left' }}><th>{t("Company")}</th><th>{t("Country")}</th><th>{t("City")}</th><th>{t("Website")}</th></tr></thead>
      <tbody>{rows.map(r => (<tr key={r.lead_id} style={{ borderTop: '1px solid var(--line)' }}><td dir="auto" style={{ padding: '8px 0' }}><Link href={`/leads/${r.lead_id}`}>{r.name}</Link></td>
        <td>{t(r.country)}</td><td>{r.city}</td><td>{r.website ? <a href={r.website} target="_blank" rel="noreferrer">{r.website}</a> : <span className="muted">{t("Not found")}</span>}</td></tr>))}</tbody></table></div></>);
}
