import { describe, it, expect } from 'vitest';
import { tr, RU } from '../lib/i18n';
describe('i18n', () => {
  it('Russian is applied and interpolated; English passes through', () => {
    expect(tr('ru', 'Dashboard')).toBe('Дашборд');
    expect(tr('ru', '{n} with phone', { n: 5 })).toBe('с телефоном: 5');
    expect(tr('en', '{n} with phone', { n: 5 })).toBe('5 with phone');
    expect(tr('ru', 'Unknown text')).toBe('Unknown text');
  });
  it('every stage and tier has a Russian label', () => {
    for (const k of ['New - Uncontacted', 'Won/Partner', 'High', 'Below 40', 'Closed - Competitor (Do Not Pitch)']) expect(RU[k]).toBeTruthy();
  });
});
