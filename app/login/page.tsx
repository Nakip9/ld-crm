'use client';
import { useState } from 'react';
import { useT } from '../../components/I18n';
export default function Login() {
  const t = useT(); const [u, setU] = useState(''); const [p, setP] = useState(''); const [err, setErr] = useState('');
  const go = async () => { const r = await (await fetch('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ user: u, password: p }) })).json(); r.ok ? (location.href = '/') : setErr(t(r.error)); };
  return (<div className="login"><div className="card" style={{ width: 340 }}>
    <h1 style={{ fontSize: 22 }}>LD Export CRM</h1><p className="sub">{t('Sign in')}</p>
    <input className="search" style={{ width: '100%', marginBottom: 8 }} placeholder={t('Username')} autoComplete="username" value={u} onChange={e => setU(e.target.value)} />
    <input className="search" style={{ width: '100%', marginBottom: 12 }} type="password" placeholder={t('Password')} autoComplete="current-password" value={p} onChange={e => setP(e.target.value)} onKeyDown={e => e.key === 'Enter' && go()} />
    <button className="btn" style={{ width: '100%', background: 'var(--brand)', color: 'var(--brand-ink)' }} onClick={go}>{t('Sign in')}</button>
    {err && <p className="badge b-bad" style={{ marginTop: 10 }}>{err}</p>}</div></div>);
}
