'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { act } from './act';
import { useT } from './I18n';
type Task = { id: number; title: string; due: string | null; done: number };
export default function LeadTools({ id, competitor, tasks }: { id: string; competitor: boolean; tasks: Task[] }) {
  const t = useT(), r = useRouter();
  const [err, setErr] = useState(''); const [f, setF] = useState({ field: 'phone', value: '', source: '' }); const [note, setNote] = useState(''); const [tk, setTk] = useState({ title: '', due: '' });
  const run = async (b: object, reset: () => void) => { const e = await act(b); if (e) setErr(t(e)); else { setErr(''); reset(); r.refresh(); } };
  const inp = { className: 'search', style: { width: '100%', marginTop: 6 } } as const;
  return (<div className="grid g2" style={{ marginTop: 14 }}>
    <div className="card"><h2>{t('Edit contact (source note required)')}</h2>
      <select className="btn" aria-label={t('Field')} value={f.field} onChange={e => setF({ ...f, field: e.target.value })}>
        <option value="phone">{t('Phone')}</option><option value="email">{t('Email')}</option><option value="website">{t('Website')}</option></select>
      <input {...inp} dir="auto" placeholder={t('New value')} value={f.value} onChange={e => setF({ ...f, value: e.target.value })} />
      <input {...inp} placeholder={t('Source of this information')} value={f.source} onChange={e => setF({ ...f, source: e.target.value })} />
      <button className="btn" style={{ marginTop: 8 }} onClick={() => run({ type: 'contact', id, ...f }, () => setF({ ...f, value: '', source: '' }))}>{t('Save')}</button></div>
    <div className="card"><h2>{t('Notes')}</h2>
      <input {...inp} dir="auto" placeholder={t('Note text')} value={note} onChange={e => setNote(e.target.value)} />
      <button className="btn" style={{ margin: '8px 0 14px' }} onClick={() => run({ type: 'note', id, body: note }, () => setNote(''))}>{t('Add note')}</button>
      <h2>{t('Tasks')}</h2>
      {competitor ? <p className="muted">{t('Competitors cannot have tasks (Do Not Pitch)')}</p> : <>
        <input {...inp} placeholder={t('Task title')} value={tk.title} onChange={e => setTk({ ...tk, title: e.target.value })} />
        <input {...inp} type="date" aria-label={t('Due')} value={tk.due} onChange={e => setTk({ ...tk, due: e.target.value })} />
        <button className="btn" style={{ marginTop: 8 }} onClick={() => run({ type: 'task', id, ...tk }, () => setTk({ title: '', due: '' }))}>{t('Add task')}</button></>}
      {tasks.map(x => <label key={x.id} style={{ display: 'block', marginTop: 6, opacity: x.done ? .5 : 1 }}><input type="checkbox" checked={!!x.done} onChange={() => run({ type: 'taskdone', taskId: x.id }, () => {})} /> {x.title} {x.due && <span className="muted">· {x.due}</span>}</label>)}</div>
    {err && <span className="badge b-bad">{err}</span>}</div>);
}
