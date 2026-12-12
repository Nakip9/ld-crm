'use client';
import { useT } from './I18n';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { act } from './act';
export default function ThresholdForm({ th }: { th: { high: number; medium: number; low: number } }) {
  const t = useT();
  const [v, setV] = useState(th); const [msg, setMsg] = useState(''); const router = useRouter();
  const f = (k: 'high' | 'medium' | 'low') => (<label>{t(k)} ≥ <input className="search" style={{ width: 80, minWidth: 0 }} type="number" value={v[k]} onChange={e => setV({ ...v, [k]: +e.target.value })} /></label>);
  return (<div className="tb">{f('high')}{f('medium')}{f('low')}
    <button className="btn" onClick={async () => { const e = await act({ type: 'thresholds', ...v }); setMsg(e ? t(e) : t('Saved — tiers recomputed')); if (!e) router.refresh(); }}>{t("Save &amp; recompute")}</button><span className="muted">{msg}</span></div>);
}
