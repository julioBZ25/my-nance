import { hasUnfundedWithdrawals } from './savings-validation';
import { type Store, type Tx } from '../../../entities/finance';
export function removeTransaction(
  data: Store,
  id: string | null,
): { error: string } | { transactions: Tx[] } {
  const transactions = data.tx.filter((t) => t.id !== id);
  if (hasUnfundedWithdrawals(data, transactions))
    return {
      error:
        'No puedes eliminar un aporte que ya recuperaste. Ajusta primero las recuperaciones.',
    };
  return { transactions };
}
