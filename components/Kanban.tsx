'use client';
import { useT } from './I18n';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { act } from './act';
import { STAGES } from '../lib/stages';
type Card = { lead_id: string; name: string; city: string; score: number; tier: string };
export default function Kanban({ cols }: { cols: { stage: string; n: number; cards: Card[] }[] }) {
  const t = useT();
  const router = useRouter();
  async function move(c: Card, stage: string) {
    const note = stage === 'Won/Partner' ? prompt(t('Evidence note required for Won/Partner (e.g. signed agreement, PO number):')) ?? '' : '';
    if (stage === 'Won/Partner' && !note) return;
    const err = await act({ type: 'stage', id: c.lead_id, stage, note });
    err ? alert(t(err)) : router.refresh();
  }
  return (<div style={{ display: 'grid', gridAutoFlow: 'column', gridAutoColumns: 'minmax(250px,1fr)', gap: 12, overflowX: 'auto', paddingBottom: 12 }}>
    {cols.map(col => (<section key={col.stage} className="card" style={{ padding: 12, background: 'var(--surface-2)', maxHeight: '72vh', overflow: 'auto' }}>
      <h2 style={{ fontSize: 14, position: 'sticky', top: -12, background: 'var(--surface-2)', margin: 0, padding: '2px 0 8px' }}>{t(col.stage)} <span className="badge">{col.n}</span></h2>
      {col.cards.map(c => (<div key={c.lead_id} className="card" style={{ padding: 10, margin: '8px 0', boxShadow: 'none' }}>
        <div dir="auto" style={{ fontWeight: 600, fontSize: 13 }}><Link href={`/leads/${c.lead_id}`}>{c.name}</Link></div>
        <div className="muted" style={{ fontSize: 12 }}>{c.city} · {t(c.tier)} · {c.score}</div>
        <select aria-label={t('Move to stage')} value={col.stage} onChange={e => move(c, e.target.value)} className="btn" style={{ marginTop: 6, width: '100%', padding: 4, fontSize: 12 }}>
          {STAGES.map(s => <option key={s} value={s}>{t(s)}</option>)}</select></div>))}
      {col.n > col.cards.length && <p className="muted" style={{ fontSize: 12 }}>{t('Top {n} by score shown — use Leads to see all.',{n:col.cards.length})}</p>}
    </section>))}</div>);
}
