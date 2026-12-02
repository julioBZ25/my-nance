import { describe, expect, it } from 'vitest';
import type { Store } from './types';
import { seed } from './demo';
import { monthTotals, remainingBalance, savedBalance } from './calculations';

const balanceStore: Store = {
  months: {
    '2026-11': {
      income: 0,
      mode: 'balance',
      openingBalance: 2000,
      balanceDate: '2026-11-05',
      coveredTxIds: ['b0'],
      cats: [
        { id: 'rent', name: 'Alquiler', budget: 800, kind: 'fixed', icon: 0 },
        {
          id: 'food',
          name: 'Alimentación',
          budget: 400,
          kind: 'variable',
          icon: 0,
        },
        { id: 'saving', name: 'Ahorro', budget: 200, kind: 'saving', icon: 5 },
      ],
    },
  },
  tx: [
    {
      id: 'b0',
      date: '2026-11-03',
      category: 'food',
      description: 'Previo',
      amount: 50,
      kind: 'expense',
    },
    {
      id: 'b1',
      date: '2026-11-06',
      category: 'rent',
      description: 'Pago',
      amount: 800,
      kind: 'expense',
    },
    {
      id: 'b2',
      date: '2026-11-10',
      category: 'food',
      description: 'Mercado',
      amount: 120.35,
      kind: 'expense',
    },
    {
      id: 'b3',
      date: '2026-11-12',
      category: 'income',
      description: 'Extra',
      amount: 300,
      kind: 'income',
    },
    {
      id: 'b4',
      date: '2026-11-15',
      category: 'saving',
      description: 'Aporte',
      amount: 100,
      kind: 'saving',
    },
    {
      id: 'b5',
      date: '2026-11-20',
      category: 'saving',
      description: 'Recupero',
      amount: 40,
      kind: 'withdrawal',
    },
  ],
  personal: true,
};

const precisionStore: Store = {
  months: {
    '2026-12': {
      income: 1000,
      cats: [
        {
          id: 'food',
          name: 'Alimentación',
          budget: 300,
          kind: 'variable',
          icon: 0,
        },
      ],
    },
  },
  tx: [
    {
      id: 'p1',
      date: '2026-12-01',
      category: 'food',
      description: 'a',
      amount: 0.1,
    },
    {
      id: 'p2',
      date: '2026-12-01',
      category: 'food',
      description: 'b',
      amount: 0.2,
    },
  ],
  personal: true,
};

describe('remainingBalance', () => {
  it('modo saldo: parte del saldo declarado y omite movimientos cubiertos', () => {
    expect(remainingBalance(balanceStore, '2026-11')).toBe(1319.65);
  });
});

describe('savedBalance', () => {
  it('cuenta aportes de la demo hasta la fecha', () => {
    expect(savedBalance(seed(), '2026-10-31')).toBe(140);
  });
  it('resta recuperaciones', () => {
    expect(savedBalance(balanceStore, '2026-11-30')).toBe(60);
  });
});

describe('monthTotals (caracterización)', () => {
  it('demo octubre 2026', () => {
    expect(monthTotals(seed(), '2026-10')).toMatchInlineSnapshot(`
      {
        "additional": 0,
        "balance": 675.36,
        "cashflow": {
          "additional": 0,
          "expenses": 2191.5,
          "recovered": 0,
          "reference": 3006.86,
          "savings": 140,
        },
        "currentBalance": 675.36,
        "expenses": 2191.5,
        "pending": 207,
        "planned": 3006.86,
        "recovered": 0,
        "savings": 140,
        "shortfall": 0,
        "unallocated": 0,
      }
    `);
  });
  it('modo saldo noviembre 2026', () => {
    expect(monthTotals(balanceStore, '2026-11')).toMatchInlineSnapshot(`
      {
        "additional": 300,
        "balance": 1319.65,
        "cashflow": {
          "additional": 300,
          "expenses": 920.35,
          "recovered": 40,
          "reference": 2000,
          "savings": 100,
        },
        "currentBalance": 1319.65,
        "expenses": 970.35,
        "pending": 0,
        "planned": 1400,
        "recovered": 40,
        "savings": 100,
        "shortfall": 0,
        "unallocated": 650,
      }
    `);
  });
  it('precisión decimal', () => {
    expect(monthTotals(precisionStore, '2026-12').currentBalance).toBe(999.7);
    expect(monthTotals(precisionStore, '2026-12')).toMatchInlineSnapshot(`
      {
        "additional": 0,
        "balance": 999.7,
        "cashflow": {
          "additional": 0,
          "expenses": 0.3,
          "recovered": 0,
          "reference": 1000,
          "savings": 0,
        },
        "currentBalance": 999.7,
        "expenses": 0.3,
        "pending": 0,
        "planned": 1000,
        "recovered": 0,
        "savings": 0,
        "shortfall": 0,
        "unallocated": 700,
      }
    `);
  });
});
