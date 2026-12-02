import { describe, expect, it } from 'vitest';
import { matchesMovement } from './filter';

const t = {
  id: '1',
  date: '2026-10-01',
  category: 'food',
  description: 'Pan integral',
  amount: 5,
};
describe('matchesMovement', () => {
  it('filtra por tipo y texto', () => {
    expect(matchesMovement(t, 'type:expense', 'pan')).toBe(true);
    expect(matchesMovement(t, 'type:saving', '')).toBe(false);
    expect(matchesMovement(t, 'food', 'arroz')).toBe(false);
    expect(
      matchesMovement(
        { ...t, kind: 'income', category: 'income' },
        'income',
        '',
      ),
    ).toBe(true);
  });
});
