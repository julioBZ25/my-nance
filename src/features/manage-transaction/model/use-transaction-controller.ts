import { financeViews } from '../../../shared/config/navigation';
import { useState } from 'react';
import {
  type Cat,
  type Tx,
  isIncome,
  savedBalance,
} from '../../../entities/finance';
import { money, todayDate } from '../../../shared/lib';
import { buildTransaction } from './build-transaction';
import { removeTransaction } from './remove-transaction';
import type { TransactionContext } from './ports';
export function useTransactionController({
  data,
  month,
  cats,
  spent,
  commit,
  go,
  setError,
  flash,
}: TransactionContext) {
  const [undo, setUndo] = useState<string | null>(null);
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('food');
  const [date, setDate] = useState('2026-10-25');
  const [editId, setEditId] = useState<string | null>(null);
  function begin(c = 'food', t?: Tx) {
    setCategory(
      t?.kind === 'withdrawal'
        ? 'withdrawal'
        : t && isIncome(t)
          ? 'income'
          : ['income', 'withdrawal'].includes(c)
            ? c
            : cats.some((x) => x.id === c)
              ? c
              : cats[0]?.id || c,
    );
    setAmount(t ? String(t.amount) : '');
    setDescription(t?.description || '');
    setDate(
      t?.date || (todayDate().startsWith(month) ? todayDate() : month + '-01'),
    );
    setEditId(t?.id || null);
    go(financeViews.transaction);
  }
  function save() {
    const result = buildTransaction(data, month, {
      amount,
      date,
      category,
      description,
      editId,
    });
    if ('error' in result) {
      setError(result.error);
      return;
    }
    const t = result.transaction,
      n = t.amount,
      nextTx = result.transactions;
    commit({ ...data, tx: nextTx });
    setUndo(editId ? null : t.id);
    go(financeViews.main);
    flash(
      editId
        ? 'Movimiento actualizado'
        : 'Registraste ' +
            money(n) +
            ' en ' +
            (category === 'withdrawal'
              ? 'Ahorro recuperado'
              : category === 'income'
                ? 'Ingresos adicionales'
                : cats.find((c) => c.id === category)?.name),
    );
  }
  function deleteTransaction() {
    const result = removeTransaction(data, editId);
    if ('error' in result) {
      setError(result.error);
      return;
    }
    commit({ ...data, tx: result.transactions });
    go(financeViews.main);
    flash('Movimiento eliminado');
  }
  function undoLastTransaction() {
    const result = removeTransaction(data, undo);
    if ('error' in result) {
      setError(result.error);
      return;
    }
    commit({ ...data, tx: result.transactions });
    setUndo(null);
    flash('Movimiento deshecho');
  }
  function beginFixedPayment(category: Cat) {
    begin(category.id);
    setAmount(String(Math.max(0, category.budget - spent(category.id))));
    setDescription('Pago mensual');
  }
  function changeTransactionType(type: string) {
    setCategory(
      type === 'withdrawal'
        ? 'withdrawal'
        : type === 'income'
          ? 'income'
          : cats[0]?.id || 'food',
    );
  }
  function clearUndo() {
    setUndo(null);
  }
  const recoverableAtDate = Math.max(
    0,
    savedBalance(data, date, editId || undefined),
  );
  return {
    recoverableAtDate,
    amount,
    setAmount,
    description,
    setDescription,
    category,
    setCategory,
    date,
    setDate,
    editId,
    undo,
    begin,
    save,
    deleteTransaction,
    undoLastTransaction,
    beginFixedPayment,
    changeTransactionType,
    clearUndo,
  };
}
