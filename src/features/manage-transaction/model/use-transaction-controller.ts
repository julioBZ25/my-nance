import { financeViews } from '../../../shared/config/navigation';
import { useEffect, useState } from 'react';
import {
  type Cat,
  type Tx,
  isIncome,
  savedBalance,
} from '../../../entities/finance';
import { cents, money, todayDate } from '../../../shared/lib';
import { buildTransaction } from './build-transaction';
import { removeTransaction } from './remove-transaction';
import type { TransactionContext } from './ports';
function defaultTransactionDate(month: string) {
  const today = todayDate();
  return today.startsWith(month) ? today : month + '-01';
}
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
  const [date, setDate] = useState(() => defaultTransactionDate(month));
  const [editId, setEditId] = useState<string | null>(null);
  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect
    setDate(defaultTransactionDate(month));
    setAmount('');
    setDescription('');
    setEditId(null);
    setUndo(null);
  }, [month]);
  const defaultCategory = () =>
    cats.find((x) => x.kind === 'variable')?.id || cats[0]?.id || 'food';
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
              : defaultCategory(),
    );
    setAmount(t ? String(t.amount) : '');
    setDescription(t?.description || '');
    setDate(t?.date || defaultTransactionDate(month));
    setEditId(t?.id || null);
    go(financeViews.transaction);
  }
  async function save() {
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
    if (!(await commit({ ...data, tx: nextTx }))) return;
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
  async function deleteTransaction() {
    const result = removeTransaction(data, editId);
    if ('error' in result) {
      setError(result.error);
      return;
    }
    if (!(await commit({ ...data, tx: result.transactions }))) return;
    go(financeViews.main);
    flash('Movimiento eliminado');
  }
  async function undoLastTransaction() {
    const result = removeTransaction(data, undo);
    if ('error' in result) {
      setError(result.error);
      return;
    }
    if (!(await commit({ ...data, tx: result.transactions }))) return;
    setUndo(null);
    flash('Movimiento deshecho');
  }
  function beginFixedPayment(category: Cat) {
    begin(category.id);
    setAmount(String(Math.max(0, category.budget - spent(category.id))));
    setDescription('Pago mensual');
  }
  async function payFixedNow(target: Cat) {
    const pendingAmount = Math.max(0, cents(target.budget - spent(target.id)));
    if (pendingAmount <= 0) return;
    const result = buildTransaction(data, month, {
      amount: String(pendingAmount),
      date: defaultTransactionDate(month),
      category: target.id,
      description: 'Pago mensual',
      editId: null,
    });
    if ('error' in result) {
      setError(result.error);
      return;
    }
    if (!(await commit({ ...data, tx: result.transactions }))) return;
    setUndo(result.transaction.id);
    flash('Pagaste ' + money(pendingAmount) + ' de ' + target.name);
  }
  function changeTransactionType(type: string) {
    setCategory(
      type === 'withdrawal'
        ? 'withdrawal'
        : type === 'income'
          ? 'income'
          : defaultCategory(),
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
    payFixedNow,
    changeTransactionType,
    clearUndo,
  };
}
