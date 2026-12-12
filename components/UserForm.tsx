'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { act } from './act';
import { useT } from './I18n';
export default function UserForm() {
  const t = useT(), r = useRouter(); const [v, setV] = useState({ name: '', email: '', password: '', role: 'sales' }); const [m, setM] = useState('');
  const inp = { className: 'search', style: { minWidth: 140, flex: 1 } } as const;
  return (<div className="tb" style={{ marginTop: 10 }}>
    <input {...inp} placeholder={t('Full name')} value={v.name} onChange={e => setV({ ...v, name: e.target.value })} />
    <input {...inp} placeholder={t('Username')} value={v.email} onChange={e => setV({ ...v, email: e.target.value })} />
    <input {...inp} type="password" placeholder={t('Password')} value={v.password} onChange={e => setV({ ...v, password: e.target.value })} />
    <select className="btn" value={v.role} onChange={e => setV({ ...v, role: e.target.value })}><option value="sales">{t('sales')}</option><option value="admin">{t('admin')}</option></select>
    <button className="btn" onClick={async () => { const e = await act({ type: 'user', ...v }); setM(e ? t(e) : ''); if (!e) { setV({ name: '', email: '', password: '', role: 'sales' }); r.refresh(); } }}>{t('Add user')}</button>
    {m && <span className="badge b-bad">{m}</span>}</div>);
}
