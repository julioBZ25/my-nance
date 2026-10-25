import { type Store, type Tx, savedBalance } from '../../../entities/finance';
export function hasUnfundedWithdrawals(data: Store, transactions: Tx[]) {
  return transactions.some(
    (t) =>
      t.kind === 'withdrawal' &&
      savedBalance({ ...data, tx: transactions }, t.date) < 0,
  );
}
