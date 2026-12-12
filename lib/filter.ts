export type Lead = {
  id: number; lead_id: string; name: string; country: string; city: string; area: string; category: string; tier: string; score: number;
  verification: string; phone: string; email: string; email_type: string; website: string; stage: string; segment: string;
  is_competitor: number; is_distributor: number; is_oil_gas: number; is_oilfield: number; is_water: number; is_epc: number; is_end_user: number;
  has_website: number; has_phone: number; has_email: number; possible_dup: number; hay?: string;
};
export type Filters = { q: string; country: string[]; tier: string[]; category: string[]; ver: string[]; flags: string[] };
export const emptyFilters = (): Filters => ({ q: '', country: [], tier: [], category: [], ver: [], flags: [] });
/** Case-fold + strip Arabic diacritics/tatweel so Arabic search is forgiving. */
export const norm = (s: string) => (s || '').toLowerCase().replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/[أإآ]/g, 'ا');
export const withHay = (l: Lead): Lead => ({ ...l, hay: norm([l.name, l.city, l.area, l.phone, l.email, l.lead_id, l.website].join(' ')) });
export function filterLeads(all: Lead[], f: Filters): Lead[] {
  const q = norm(f.q.trim());
  return all.filter(l =>
    (!q || (l.hay ?? '').includes(q)) &&
    (!f.country.length || f.country.includes(l.country)) &&
    (!f.tier.length || f.tier.includes(l.tier)) &&
    (!f.category.length || f.category.includes(l.category)) &&
    (!f.ver.length || f.ver.includes(l.verification)) &&
    f.flags.every(k => (l as any)[k] === 1));
}
export const verLabel = (v: string, long = false) =>
  v === 'Audited' ? 'Audited (checklist complete)' : v === 'Verified' ? (long ? 'Verified (earlier pass, re-audit recommended)' : 'Verified · earlier pass') : v;
export const emailWarning = (l: { email: string; email_type: string; email_source?: string }) =>
  !!l.email && (!/corporate/i.test(l.email_type) || /review|maps/i.test(l.email_source || ''));
