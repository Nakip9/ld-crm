import { getT } from '../../../lib/lang';
import Link from 'next/link';
import LeadTools from '../../../components/LeadTools';
import { notFound } from 'next/navigation';
import { getDb, COMPETITOR_STAGE } from '../../../lib/db';
import { SCORE_PARTS } from '../../../lib/columns';
import { verLabel, emailWarning } from '../../../lib/filter';
export const dynamic = 'force-dynamic';
export default async function Lead({ params }: { params: Promise<{ id: string }> }) {
  const t = await getT();
  const nf = (v: unknown) => (v === '' || v == null ? <span className="muted">{t('Not found')}</span> : <>{String(v)}</>);
  const { id } = await params;
  const db = getDb();
  const l = db.prepare('SELECT * FROM leads WHERE lead_id = ?').get(id) as any;
  if (!l) notFound();
  const dups = l.dup_group ? db.prepare('SELECT lead_id,name,city,phone,branch_status FROM leads WHERE dup_group=? AND id<>?').all(l.dup_group, l.id) as any[] : [];
  const raw = JSON.parse(l.raw || '{}') as Record<string, string>;
  const warn = emailWarning(l);
  const tasks = db.prepare('SELECT id,title,due,done FROM tasks WHERE lead_id=? ORDER BY done, due').all(l.id) as any[];
  const ev: { at: string; who: string; text: string }[] = [];
  for (const r of db.prepare(`SELECT a.at,u.name who,a.action,a.detail FROM audit_log a LEFT JOIN users u ON u.id=a.user_id WHERE a.entity='lead' AND a.entity_id=?`).all(l.id) as any[]) {
    const d = JSON.parse(r.detail || '{}');
    if (r.action === 'stage') ev.push({ at: r.at, who: r.who || '—', text: t('Stage changed: {a} → {b}', { a: t(d.from), b: t(d.to) }) + (d.note ? ` (${d.note})` : '') });
    else if (r.action === 'audit') ev.push({ at: r.at, who: r.who || '—', text: t('Audit completed') });
  }
  const hist = db.prepare(`SELECT c.at,u.name who,c.field,c.old_value o,c.new_value n,c.source_note s FROM field_changes c LEFT JOIN users u ON u.id=c.user_id WHERE c.lead_id=? ORDER BY c.at DESC`).all(l.id) as any[];
  for (const h of hist) ev.push({ at: h.at, who: h.who || '—', text: `${h.field}: ${h.o || '—'} → ${h.n || '—'} · ${h.s}` });
  for (const n of db.prepare(`SELECT n.at,u.name who,n.body FROM notes n LEFT JOIN users u ON u.id=n.user_id WHERE n.lead_id=?`).all(l.id) as any[]) ev.push({ at: n.at, who: n.who || '—', text: `${t('Note')}: ${n.body}` });
  ev.sort((a, b) => b.at.localeCompare(a.at));
  return (<>
    <div className="crumb"><Link href="/leads">{t("← Leads")}</Link></div>
    <h1 dir="auto">{l.name}</h1>
    <p className="sub">{l.lead_id} · {[l.city, l.area, l.country].filter(Boolean).join(' · ')} · {t(l.category)}</p>
    {l.is_competitor ? <div className="banner b-bad">{t('Competitor — Do not pitch. Stage locked to “{s}”. Excluded from all outreach, tasks and queues.',{s:t(COMPETITOR_STAGE)})}</div> : null}
    {l.verification === 'Verified' ? <div className="banner b-warn">{t(verLabel('Verified', true))}{l.evidence_url ? <> · <a href={l.evidence_url} target="_blank" rel="noreferrer">evidence</a></> : null}</div> : null}
    {l.possible_dup ? <div className="banner b-info">{t('Possible duplicate — {b}. Review before any contact. {n} related record(s) below.',{b:l.branch_status,n:dups.length})}</div> : null}
    <div className="grid g2">
      <div className="card"><h2>{t('Score')} <span className="badge b-info">{t(l.tier)}</span> <span style={{ float: 'right' }}>{l.score}/100</span></h2>
        {SCORE_PARTS.map(p => (<div className="bar" key={p.f}><span>{t(p.en)}</span><span className="t"><i style={{ width: `${(l[p.f] / p.max) * 100}%` }} /></span><b>{l[p.f]}/{p.max}</b></div>))}
        <p className="muted" style={{ fontSize: 13 }}>{l.rationale}</p></div>
      <div className="card"><h2>{t("Contacts")}</h2>
        <dl className="kv">
          <dt>{t("Phone")}</dt><dd>{nf(l.phone)} {l.phone_flag?.startsWith('Suspicious') ? <span className="badge b-warn">{l.phone_flag}</span> : null}</dd>
          <dt>{t("Email")}</dt><dd>{nf(l.email)} {warn ? <span className="badge b-warn" title={t('Free-mail or taken from public review text — verify before use')}>{t('Verify source:')} {l.email_type || l.email_source}</span> : null}</dd>
          <dt>{t("Other emails")}</dt><dd>{nf(l.extra_emails)}</dd>
          <dt>{t("Website")}</dt><dd>{l.website ? <a href={l.website} target="_blank" rel="noreferrer">{l.website}</a> : <span className="muted">{t('Not found')}</span>} {l.website_type && l.website_type !== 'Corporate website' && l.website_type !== 'None' ? <span className="badge b-warn">{l.website_type}</span> : null}</dd>
          <dt>{t("Google Maps")}</dt><dd>{l.maps_url ? <a href={l.maps_url} target="_blank" rel="noreferrer">{t("Open listing")}</a> : <span className="muted">{t('Not found')}</span>}</dd>
          <dt>{t("Stage")}</dt><dd>{t(l.stage)}</dd>
        </dl><p className="muted" style={{ fontSize: 12 }}>{t("Contact fields are read-only in this build; edits will require a source note and are logged field-by-field.")}</p></div>
    </div>
    {dups.length ? <div className="card" style={{ marginTop: 14 }}><h2>{t('Duplicates')} ({l.dup_group})</h2>
      {dups.map(d => <div key={d.lead_id}><Link href={`/leads/${d.lead_id}`}>{d.name}</Link> <span className="muted">· {d.city} · {d.phone || 'no phone'} · {d.branch_status}</span></div>)}</div> : null}
    <LeadTools id={l.lead_id} competitor={!!l.is_competitor} tasks={tasks} />
    <div className="card" style={{ marginTop: 14 }}><h2>{t('Activity timeline')}</h2>
      {ev.length ? ev.map((e, i) => <div key={i} style={{ padding: '6px 0', borderTop: i ? '1px solid var(--line)' : 0, fontSize: 13 }} dir="auto"><span className="muted mono">{e.at} · {e.who}</span><br />{e.text}</div>) : <p className="muted">—</p>}</div>
    <div className="card" style={{ marginTop: 14 }}><h2>{t("Source data")}</h2>
      <dl className="kv">{Object.entries(raw).filter(([, v]) => v).map(([k, v]) => [<dt key={k + 't'}>{k}</dt>, <dd key={k} dir="auto">{v}</dd>])}</dl></div>
  </>);
}
