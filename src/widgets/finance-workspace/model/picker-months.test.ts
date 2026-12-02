import { describe, expect, it } from 'vitest';
import { pickerMonths } from './picker-months';

describe('pickerMonths', () => {
  it('va del primer mes configurado a tres meses después de hoy', () => {
    expect(pickerMonths(['2026-10'], '2026-10', '2026-12')).toEqual([
      '2026-10',
      '2026-11',
      '2026-12',
      '2027-01',
      '2027-02',
      '2027-03',
    ]);
  });
  it('incluye meses configurados posteriores', () => {
    expect(pickerMonths(['2027-06'], '2026-12', '2026-12').at(-1)).toBe(
      '2027-06',
    );
  });
});
