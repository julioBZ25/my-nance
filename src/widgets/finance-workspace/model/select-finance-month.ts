import {
  type Store,
  isCredit,
  monthTotals,
  savedBalance,
} from '../../../entities/finance';
import { todayDate } from '../../../shared/lib';
export function selectFinanceMonth(data: Store, month: string) {
  const current = data.months[month],
    cats = current?.cats || [],
    tx = data.tx.filter((t) => t.date.startsWith(month));
  const spent = (id: string) =>
    tx
      .filter((t) => !isCredit(t) && t.category === id)
      .reduce((s, t) => s + t.amount, 0);
  const totals = monthTotals(data, month),
    additionalIncome = totals.additional,
    pending = totals.pending,
    currentBalance = totals.currentBalance;
  const previousMonth = Object.keys(data.months)
    .filter((k) => k < month)
    .sort()
    .at(-1);
  const previousBudget = previousMonth ? data.months[previousMonth] : undefined;
  const balanceMode = current?.mode === 'balance';
  const activeCheckpoint = Object.keys(data.months)
    .filter((k) => k <= month && data.months[k].openingBalance !== undefined)
    .sort()
    .at(-1);
  const checkpointMonth = activeCheckpoint
    ? data.months[activeCheckpoint]
    : undefined;

  const today = tx.filter(
    (t) =>
      !isCredit(t) &&
      t.date === todayDate() &&
      cats.find((c) => c.id === t.category)?.kind !== 'saving',
  );
  const recoverableSavings = Math.max(0, savedBalance(data, month + '-31'));
  return {
    current,
    cats,
    tx,
    spent,
    totals,
    additionalIncome,
    pending,
    currentBalance,
    previousBudget,
    balanceMode,
    checkpointMonth,
    today,
    recoverableSavings,
  };
}
export type SelectedFinanceMonth = ReturnType<typeof selectFinanceMonth>;
