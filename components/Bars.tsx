export function Bars({ rows, total, colors }: { rows: { k: string; n: number }[]; total?: number; colors?: Record<string, string> }) {
  const max = total ?? Math.max(1, ...rows.map(r => r.n));
  return <div>{rows.map(r => (
    <div className="bar" key={r.k}><span title={r.k}>{r.k || '—'}</span>
      <span className="t"><i style={{ width: `${(r.n / max) * 100}%`, background: colors?.[r.k] }} /></span><b>{r.n.toLocaleString()}</b></div>))}</div>;
}
