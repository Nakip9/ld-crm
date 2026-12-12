import { getT } from '../../lib/lang';
import AuditForm from '../../components/AuditForm';
import { auditQueue } from '../../lib/queries';
import { verLabel } from '../../lib/filter';
export const dynamic = 'force-dynamic';
export default async function Audit() {
  const t = await getT();
  const q = auditQueue(); const shown = q.slice(0, 25);
  return (<><h1>{t("Audit queue")}</h1>
    <p className="sub">{t('{n} leads awaiting a Website & Fit Audit, highest score first (competitors excluded). Completing the checklist records evidence URL, date and user.',{n:q.length})}</p>
    {shown.map(l => (<details key={l.lead_id} className="card" style={{ marginBottom: 8 }}>
      <summary style={{ cursor: 'pointer' }}><b dir="auto">{l.name}</b> <span className="muted">· {l.city} · score {l.score} · {t(verLabel(l.verification, true))}</span></summary>
      <p className="muted" style={{ fontSize: 13 }}>{l.website ? <a href={l.website} target="_blank" rel="noreferrer">{l.website}</a> : t('No website on file')} · <a href={`/leads/${l.lead_id}`}>{t('Lead detail')}</a></p>
      <AuditForm id={l.lead_id} /></details>))}</>);
}
