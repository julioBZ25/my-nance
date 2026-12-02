import { describe, expect, it } from 'vitest';
import { seed } from './demo';
import { copyBudget } from './calculations';
import { summarizeMonth } from './month-summary';

describe('summarizeMonth', () => {
  it('compara con el mes anterior configurado', () => {
    const data = seed();
    data.months['2026-11'] = copyBudget(data.months['2026-10']);
    data.tx.push({
      id: 'n1',
      date: '2026-11-03',
      category: 'food',
      description: 'x',
      amount: 450,
    });
    const summary = summarizeMonth(data, '2026-11');
    expect(summary.previous).toBe('2026-10');
    expect(summary.categories.find((c) => c.id === 'food')).toMatchObject({
      spent: 450,
      previousSpent: 300,
      change: 50,
    });
    expect(summary.categories.find((c) => c.id === 'transport')).toMatchObject({
      spent: 0,
      previousSpent: 60,
      change: -100,
    });
  });
  it('sin mes anterior no compara', () => {
    const summary = summarizeMonth(seed(), '2026-10');
    expect(summary.previous).toBeNull();
    expect(summary.categories.every((c) => c.change === null)).toBe(true);
  });
});
