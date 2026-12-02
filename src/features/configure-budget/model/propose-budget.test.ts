import { describe, expect, it } from 'vitest';
import { proposeBudget } from './propose-budget';

describe('proposeBudget', () => {
  it('reparte 50/30/20 solo el restante tras los fijos', () => {
    const result = proposeBudget(
      [{ id: 'rent', name: 'Alquiler', budget: 2500, kind: 'fixed', icon: 0 }],
      4000,
    );
    expect(result.status).toBe('generated');
    expect(result.categories.map((c) => [c.id, c.kind, c.budget])).toEqual([
      ['rent', 'fixed', 2500],
      ['food', 'variable', 450],
      ['transport', 'variable', 187.5],
      ['health', 'variable', 112.5],
      ['leisure', 'variable', 270],
      ['personal', 'variable', 180],
      ['saving', 'saving', 300],
    ]);
  });
  it('no propone si los fijos igualan el sueldo', () => {
    const draft = [
      {
        id: 'rent',
        name: 'Alquiler',
        budget: 4000,
        kind: 'fixed' as const,
        icon: 0,
      },
    ];
    expect(proposeBudget(draft, 4000)).toEqual({
      categories: draft,
      status: 'insufficient',
    });
  });
});
