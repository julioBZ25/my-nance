import { describe, expect, it } from 'vitest';
import { seed } from '../../../entities/finance';
import { buildTransaction } from './build-transaction';
import { removeTransaction } from './remove-transaction';

const input = {
  amount: '25',
  date: '2026-10-10',
  category: 'food',
  description: '',
  editId: null,
};

describe('buildTransaction', () => {
  it('rechaza importes no positivos', () => {
    expect(
      buildTransaction(seed(), '2026-10', { ...input, amount: '0' }),
    ).toEqual({
      error: 'Indica un importe mayor a cero y una fecha válida.',
    });
  });
  it('rechaza fechas de otro mes', () => {
    expect(
      buildTransaction(seed(), '2026-10', { ...input, date: '2026-11-01' }),
    ).toEqual({
      error: 'La fecha debe pertenecer al mes seleccionado.',
    });
  });
  it('limita la recuperación al ahorro registrado', () => {
    expect(
      buildTransaction(seed(), '2026-10', {
        ...input,
        category: 'withdrawal',
        amount: '200',
        date: '2026-10-31',
      }),
    ).toEqual({
      error:
        'Solo puedes recuperar el ahorro registrado hasta esta fecha: S/ 140.',
    });
  });
  it('usa el nombre de la categoría como descripción por defecto', () => {
    const result = buildTransaction(seed(), '2026-10', input);
    expect('transaction' in result && result.transaction).toMatchObject({
      kind: 'expense',
      category: 'food',
      description: 'Alimentación',
      amount: 25,
    });
  });
});

describe('removeTransaction', () => {
  it('impide borrar un aporte ya recuperado', () => {
    const data = seed();
    data.tx.push({
      id: 'w1',
      date: '2026-10-20',
      category: 'saving',
      description: 'x',
      amount: 100,
      kind: 'withdrawal',
    });
    expect(removeTransaction(data, 'a1')).toEqual({
      error:
        'No puedes eliminar un aporte que ya recuperaste. Ajusta primero las recuperaciones.',
    });
  });
});
