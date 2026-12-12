'use client';
import { useT } from './I18n';
import { actJson } from './act';
import { STAGES } from '../lib/stages';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Lead, Filters, emptyFilters, filterLeads, withHay, verLabel } from '../lib/filter';
const ROW = 44, OVER = 8;
const FLAGS: [string, string][] = [['has_phone', 'Phone'], ['has_email', 'Email'], ['has_website', 'Website'], ['is_distributor', 'Distributor'], ['is_oil_gas', 'Oil & gas'], ['is_water', 'Water'], ['is_epc', 'EPC'], ['is_end_user', 'End user'], ['is_competitor', 'Competitor'], ['possible_dup', 'Possible dup']];
const TIERS = ['High', 'Medium', 'Low', 'Below 40'];
const tierColor: Record<string, string> = { High: 'var(--t-high)', Medium: 'var(--t-medium)', Low: 'var(--t-low)', 'Below 40': 'var(--t-below)' };
const toggle = (a: string[], v: string) => (a.includes(v) ? a.filter(x => x !== v) : [...a, v]);
export default function LeadsTable() {
  const t = useT();
  const [all, setAll] = useState<Lead[]>([]);
  const [f, setF] = useState<Filters>(emptyFilters());
  const [top, setTop] = useState(0);
  const [sel, setSel] = useState<Set<string>>(new Set()); const [users, setUsers] = useState<{ id: number; name: string }[]>([]);
  useEffect(() => { fetch('/api/users').then(r => r.json()).then(setUsers); }, []);
  async function bulk(op: object) { const r = await actJson({ type: 'bulk', ids: [...sel], ...op }); if (r.ok) { alert(t('Done: {d}, skipped: {s} (competitors are never changed)', { d: r.done, s: r.skipped })); setSel(new Set()); } else alert(t(r.error)); }
  const tog = (id: string) => { const n = new Set(sel); n.has(id) ? n.delete(id) : n.add(id); setSel(n); };
  useEffect(() => { fetch('/api/leads').then(r => r.json()).then((d: Lead[]) => setAll(d.map(withHay))); }, []);
  const rows = useMemo(() => filterLeads(all, f), [all, f]);
  const cats = useMemo(() => [...new Set(all.map(l => l.category))].sort(), [all]);
  const first = Math.max(0, Math.floor(top / ROW) - OVER), last = Math.min(rows.length, first + Math.ceil(680 / ROW) + OVER * 2);
  const chip = (k: keyof Filters, v: string, label = v) => (
    <button key={v} className="chip" aria-pressed={(f[k] as string[]).includes(v)} onClick={() => setF({ ...f, [k]: toggle(f[k] as string[], v) })}>{t(label)}</button>);
  function exportCsv() {
    const head = ['Lead_ID', 'Company', 'Country', 'City', 'Category', 'Tier', 'Score', 'Verification', 'Phone', 'Email', 'Website', 'Stage'];
    const esc = (s: unknown) => `"${String(s ?? '').replace(/"/g, '""')}"`;
    const body = rows.map(l => [l.lead_id, l.name, l.country, l.city, l.category, l.tier, l.score, l.verification, l.phone, l.email, l.website, l.stage].map(esc).join(','));
    const url = URL.createObjectURL(new Blob(['\uFEFF' + [head.join(','), ...body].join('\n')], { type: 'text/csv;charset=utf-8' }));
    Object.assign(document.createElement('a'), { href: url, download: 'ld-leads-view.csv' }).click();
  }
  return (<>
    <h1>{t("Leads")}</h1><p className="sub">{all.length ? `${rows.length.toLocaleString('ru-RU')} ${t('of')} ${all.length.toLocaleString('ru-RU')} ${t('leads')}` : t('Loading…')}</p>
    <div className="tb"><input className="search" dir="auto" placeholder={t("Search name, city, area, phone, email… (Arabic supported)")} value={f.q} onChange={e => setF({ ...f, q: e.target.value })} aria-label={t('Search leads')} />
      <button className="btn" onClick={() => setF(emptyFilters())}>{t("Reset")}</button><button className="btn" onClick={exportCsv}>{t("Export view (CSV)")}</button></div>
    <div className="tb"><span className="lbl">{t("Country")}</span>{['Saudi Arabia', 'Qatar'].map(v => chip('country', v, t(v)))}
      <span className="lbl" style={{ marginLeft: 8 }}>{t("Tier")}</span>{TIERS.map(v => chip('tier', v))}
      <span className="lbl" style={{ marginLeft: 8 }}>{t("Verification")}</span>{['Audited', 'Verified', 'Partially Verified', 'Unverified'].map(v => chip('ver', v))}</div>
    <div className="tb"><span className="lbl">{t("Has / is")}</span>{FLAGS.map(([k, l]) => chip('flags', k, l))}</div>
    <div className="tb"><span className="lbl">{t("Category")}</span>{cats.map(v => chip('category', v, t(v).replace('. ', ' · ')))}</div>
    {sel.size > 0 && <div className="bulk"><b>{t('Selected: {n}', { n: sel.size })}</b>
      <select className="btn" defaultValue="" onChange={e => { if (e.target.value) { bulk({ stage: e.target.value }); e.target.value = ''; } }}><option value="">{t('Set stage…')}</option>{STAGES.filter(s => s !== 'Won/Partner').map(s => <option key={s} value={s}>{t(s)}</option>)}</select>
      <select className="btn" defaultValue="" onChange={e => { if (e.target.value) { bulk({ owner: +e.target.value }); e.target.value = ''; } }}><option value="">{t('Assign owner…')}</option>{users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}</select>
      <button className="btn" onClick={() => setSel(new Set())}>{t('Clear')}</button></div>}
    <div className="tbl">
      <div className="th"><input type="checkbox" aria-label={t('Select all')} checked={rows.length > 0 && sel.size === rows.length} onChange={e => setSel(e.target.checked ? new Set(rows.map(r => r.lead_id)) : new Set())} /><span>{t("Company")}</span><span>{t("City")}</span><span>{t("Category")}</span><span>{t("Tier")}</span><span className="num">{t("Score")}</span><span>{t("Verification")}</span><span>{t("Contact")}</span></div>
      <div className="scroll" onScroll={e => setTop(e.currentTarget.scrollTop)}>
        <div style={{ height: rows.length * ROW, position: 'relative' }}>
          {rows.slice(first, last).map((l, i) => (
            <div className="tr" key={l.id} style={{ position: 'absolute', top: (first + i) * ROW, left: 0, right: 0 }}>
              <input type="checkbox" aria-label={t('Select')} checked={sel.has(l.lead_id)} onChange={() => tog(l.lead_id)} />
              <span dir="auto"><Link href={`/leads/${l.lead_id}`}>{l.name}</Link> {l.is_competitor ? <span className="badge b-bad" title={t('Competitor — never pitch')}>{t("Do not pitch")}</span> : null}</span>
              <span>{l.city}</span><span title={t(l.category)}>{t(l.category)}</span>
              <span><i className="tier" style={{ background: tierColor[l.tier] }} />{t(l.tier)}</span><span className="num">{l.score}</span>
              <span>{l.verification === 'Verified' ? <span className="badge b-warn" title={t(verLabel(l.verification, true))}>{t(verLabel(l.verification))}</span> : <span className="muted">{t(l.verification)}</span>}</span>
              <span className="muted">{l.phone || t('Not found')}</span>
            </div>))}
        </div>
      </div>
    </div>
  </>);
}
