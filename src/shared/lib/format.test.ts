import { describe, expect, it } from 'vitest';
import {
  cents,
  fromCents,
  money,
  monthTitle,
  shiftMonth,
  toCents,
} from './format';

describe('format', () => {
  it('cents', () => {
    expect(cents(0.1 + 0.2)).toBe(0.3);
    expect(cents(1.005)).toBe(1.01);
  });
  it('toCents/fromCents', () => {
    expect(toCents(120.35)).toBe(12035);
    expect(fromCents(12035)).toBe(120.35);
    expect(Object.is(fromCents(-0), 0)).toBe(true);
  });
  it('money', () => {
    expect(money(1371)).toBe('S/ 1,371');
    expect(money(-1371)).toBe('− S/ 1,371');
    expect(money(12.5)).toBe('S/ 12.50');
    expect(money(0)).toBe('S/ 0');
  });
  it('monthTitle', () => {
    expect(monthTitle('2026-10')).toBe('Octubre de 2026');
  });
  it('shiftMonth', () => {
    expect(shiftMonth('2026-12', 1)).toBe('2027-01');
    expect(shiftMonth('2026-01', -1)).toBe('2025-12');
    expect(shiftMonth('2026-10', 3)).toBe('2027-01');
  });
});
