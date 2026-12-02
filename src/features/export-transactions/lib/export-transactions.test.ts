import { describe, expect, it } from 'vitest';
import { seed } from '../../../entities/finance';
import { buildTransactionsCsv } from './export-transactions';

describe('buildTransactionsCsv', () => {
  it('neutraliza fórmulas en las celdas', () => {
    const data = seed();
    data.tx = [
      {
        id: 'x',
        date: '2026-10-01',
        category: 'food',
        description: '=HYPERLINK("http://a")',
        amount: 5,
      },
    ];
    const csv = buildTransactionsCsv(data);
    expect(csv).toContain('"\'=HYPERLINK(""http://a"")"');
  });
  it('mantiene descripciones normales', () => {
    const data = seed();
    data.tx = [
      {
        id: 'x',
        date: '2026-10-01',
        category: 'food',
        description: 'Pan',
        amount: 5,
      },
    ];
    expect(buildTransactionsCsv(data)).toContain('"Pan"');
  });
});
