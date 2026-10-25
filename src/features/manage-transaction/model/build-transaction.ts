import { hasUnfundedWithdrawals } from './savings-validation';
import { type Store, type Tx, savedBalance } from '../../../entities/finance';
import { money } from '../../../shared/lib';
type Input = {
  amount: string;
  date: string;
  category: string;
  description: string;
  editId: string | null;
};
export function buildTransaction(
  data: Store,
  month: string,
  { amount, date, category, description, editId }: Input,
): { error: string } | { transaction: Tx; transactions: Tx[] } {
  const cats = data.months[month]?.cats || [];
  const n = Math.round(Number(amount) * 100) / 100;
  if (
    !Number.isFinite(n) ||
    n <= 0 ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    Number.isNaN(new Date(date + 'T12:00:00').getTime()) ||
    new Date(date + 'T12:00:00').toISOString().slice(0, 10) !== date
  ) {
    return { error: 'Indica un importe mayor a cero y una fecha válida.' };
  }
  if (!date.startsWith(month)) {
    return { error: 'La fecha debe pertenecer al mes seleccionado.' };
  }
  if (
    !['income', 'withdrawal'].includes(category) &&
    !cats.some((c) => c.id === category)
  ) {
    return {
      error:
        'Añade una categoría en Presupuesto antes de registrar este gasto.',
    };
  }
  if (
    category === 'withdrawal' &&
    n > savedBalance(data, date, editId || undefined)
  ) {
    return {
      error:
        'Solo puedes recuperar el ahorro registrado hasta esta fecha: ' +
        money(Math.max(0, savedBalance(data, date, editId || undefined))) +
        '.',
    };
  }
  const t: Tx = {
    kind:
      category === 'withdrawal'
        ? 'withdrawal'
        : category === 'income'
          ? 'income'
          : cats.find((c) => c.id === category)?.kind === 'saving'
            ? 'saving'
            : 'expense',
    id:
      editId || 'id-' + Date.now() + '-' + Math.random().toString(36).slice(2),
    date,
    category: category === 'withdrawal' ? 'saving' : category,
    description:
      description.trim() ||
      cats.find((c) => c.id === category)?.name ||
      (category === 'withdrawal'
        ? 'Recuperación de ahorro'
        : category === 'income'
          ? 'Ingreso adicional'
          : 'Movimiento'),
    amount: Math.round(n * 100) / 100,
  };
  const nextTx = [...data.tx.filter((x) => x.id !== editId), t];
  if (hasUnfundedWithdrawals(data, nextTx)) {
    return {
      error:
        'Este cambio dejaría recuperaciones sin ahorro suficiente. Ajusta primero las recuperaciones.',
    };
  }
  return { transaction: t, transactions: nextTx };
}
