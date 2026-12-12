export type Thresholds = { high: number; medium: number; low: number };
export const DEFAULT_THRESHOLDS: Thresholds = { high: 80, medium: 60, low: 40 };
export const TIERS = ['High', 'Medium', 'Low', 'Below 40'] as const;
export function tierOf(score: number, t: Thresholds = DEFAULT_THRESHOLDS): string {
  return score >= t.high ? 'High' : score >= t.medium ? 'Medium' : score >= t.low ? 'Low' : 'Below 40';
}
export const sumScore = (r: Record<string, number | null>) =>
  ['s_product','s_sector','s_distribution','s_projects','s_contact','s_geo'].reduce((a, k) => a + (r[k] ?? 0), 0);
