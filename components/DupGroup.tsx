'use client';
import { useT } from './I18n';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { act } from './act';
export default function DupGroup({ group, members }: { group: string; members: any[] }) {
  const t = useT();
  const router = useRouter(); const [p, setP] = useState(''); const [err, setErr] = useState('');
  const go = async (decision: string) => { const e = await act({ type: 'dup', group, decision, primary: p }); e ? setErr(t(e)) : router.refresh(); };
  return (<div className="card" style={{ marginBottom: 12 }}>
    <h2 style={{ fontSize: 15 }}>{group} <span className="badge">{members.length} {t('records')}</span></h2>
    <div className="grid" style={{ gridTemplateColumns: `repeat(${Math.min(members.length, 3)},1fr)` }}>
      {members.map(m => (<label key={m.lead_id} className="card" style={{ boxShadow: 'none', outline: p === m.lead_id ? '2px solid var(--accent)' : 'none' }}>
        <input type="radio" name={group} onChange={() => setP(m.lead_id)} /> <b dir="auto">{m.name}</b>
        <dl className="kv" style={{ gridTemplateColumns: '80px 1fr', marginTop: 6 }}><dt>{t("City")}</dt><dd>{m.city || '—'}</dd><dt>{t("Phone")}</dt><dd>{m.phone || t('Not found')}</dd>
          <dt>{t("Email")}</dt><dd>{m.email || t('Not found')}</dd><dt>{t("Website")}</dt><dd>{m.website || t('Not found')}</dd><dt>{t("Branch")}</dt><dd>{m.branch_status}</dd><dt>{t("Score")}</dt><dd>{m.score}</dd></dl>
        {m.dup_notes && <p className="muted" style={{ fontSize: 12 }}>{m.dup_notes}</p>}</label>))}</div>
    <div style={{ marginTop: 10, display: 'flex', gap: 8, alignItems: 'center' }}>
      <button className="btn" onClick={() => go('separate')}>{t("Mark as separate branches")}</button>
      <button className="btn" onClick={() => go('merge')}>{t("Merge into selected record")}</button>
      <span className="muted" style={{ fontSize: 12 }}>{t("Merge hides the others but keeps them and their history.")}</span>{err && <span className="badge b-bad">{err}</span>}</div></div>);
}
