import { validDate } from '../../../shared/lib';
import type { Store } from './types';
const object = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === 'object' && !Array.isArray(value);
const amount = (value: unknown) =>
  typeof value === 'number' && Number.isFinite(value) && value >= 0;
const text = (value: unknown) => typeof value === 'string';
export function assertFinanceStore(value: unknown): asserts value is Store {
  if (!object(value) || !object(value.months) || !Array.isArray(value.tx))
    throw new Error('Datos financieros inválidos.');
  for (const [key, month] of Object.entries(value.months)) {
    if (
      !/^\d{4}-(0[1-9]|1[0-2])$/.test(key) ||
      !object(month) ||
      !amount(month.income) ||
      !Array.isArray(month.cats)
    )
      throw new Error('Mes inválido.');
    if (
      month.mode !== undefined &&
      !['salary', 'balance'].includes(String(month.mode))
    )
      throw new Error('Situación inválida.');
    if (month.openingBalance !== undefined && !amount(month.openingBalance))
      throw new Error('Saldo inválido.');
    if (
      month.balanceDate !== undefined &&
      (!text(month.balanceDate) || !validDate(month.balanceDate))
    )
      throw new Error('Fecha inválida.');
    if (
      month.coveredTxIds !== undefined &&
      (!Array.isArray(month.coveredTxIds) || !month.coveredTxIds.every(text))
    )
      throw new Error('Movimientos incluidos inválidos.');
    for (const cat of month.cats) {
      if (
        !object(cat) ||
        !text(cat.id) ||
        !text(cat.name) ||
        !amount(cat.budget) ||
        !['fixed', 'variable', 'saving'].includes(String(cat.kind)) ||
        !Number.isInteger(cat.icon) ||
        Number(cat.icon) < 0
      )
        throw new Error('Categoría inválida.');
    }
  }
  for (const tx of value.tx) {
    if (
      !object(tx) ||
      !text(tx.id) ||
      !text(tx.date) ||
      !validDate(String(tx.date)) ||
      !text(tx.description) ||
      !text(tx.category) ||
      !amount(tx.amount) ||
      (tx.kind !== undefined &&
        !['expense', 'income', 'saving', 'withdrawal'].includes(
          String(tx.kind),
        ))
    )
      throw new Error('Movimiento inválido.');
  }
}
