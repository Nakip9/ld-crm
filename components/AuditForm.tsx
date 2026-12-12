'use client';
import { useT } from './I18n';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { act } from './act';
const CHECKS: [string, string][] = [['site', 'Official website found'], ['fit', 'Valve / pipe / flange product fit'], ['vendorList', 'Approved-vendor list found'], ['emailConfirmed', 'Email confirmed on official source']];
export default function AuditForm({ id }: { id: string }) {
  const t = useT();
  const router = useRouter();
  const [a, setA] = useState<any>({ site: false, fit: false, vendorList: false, emailConfirmed: false, brands: '', competing: '', branches: '', evidenceUrl: '', notes: '' });
  const [err, setErr] = useState('');
  const set = (k: string, v: any) => setA({ ...a, [k]: v });
  const inp = { className: 'search', style: { width: '100%', marginTop: 6 } } as const;
  return (<div style={{ padding: '8px 0' }}>
    {CHECKS.map(([k, l]) => <label key={k} style={{ display: 'block', margin: '4px 0' }}><input type="checkbox" checked={a[k]} onChange={e => set(k, e.target.checked)} /> {t(l)}</label>)}
    <input {...inp} placeholder={t("Brands carried")} value={a.brands} onChange={e => set('brands', e.target.value)} />
    <input {...inp} placeholder={t("Competing valve lines seen (if any)")} value={a.competing} onChange={e => set('competing', e.target.value)} />
    <input {...inp} placeholder={t("Branches / locations")} value={a.branches} onChange={e => set('branches', e.target.value)} />
    <input {...inp} placeholder={t("Evidence URL (required, https://…)")} value={a.evidenceUrl} onChange={e => set('evidenceUrl', e.target.value)} />
    <input {...inp} placeholder={t("Notes")} value={a.notes} onChange={e => set('notes', e.target.value)} />
    <button className="btn" style={{ marginTop: 8 }} onClick={async () => { const e = await act({ type: 'audit', id, audit: a }); e ? setErr(t(e)) : router.refresh(); }}>{t("Complete audit")}</button>
    {err && <span className="badge b-bad" style={{ marginLeft: 8 }}>{err}</span>}</div>);
}
