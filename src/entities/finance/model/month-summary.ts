import { fromCents, shiftMonth, toCents } from '../../../shared/lib';
import { isCredit, monthTotals } from './calculations';
import type { Cat, Store } from './types';

export type CategorySummary = {
  id: string;
  name: string;
  kind: Cat['kind'];
  budget: number;
  spent: number;
  previousSpent: number | null;
  change: number | null;
};

function spentByCategory(data: Store, month: string) {
  const sums = new Map<string, number>();
  for (const t of data.tx)
    if (t.date.startsWith(month + '-') && !isCredit(t))
      sums.set(t.category, (sums.get(t.category) ?? 0) + toCents(t.amount));
  return sums;
}

export function summarizeMonth(data: Store, month: string) {
  const previous = shiftMonth(month, -1);
  const hasPrevious = !!data.months[previous];
  const now = spentByCategory(data, month);
  const before = spentByCategory(data, previous);
  const categories: CategorySummary[] = (data.months[month]?.cats ?? []).map(
    (c) => {
      const spent = now.get(c.id) ?? 0;
      const prior = hasPrevious ? (before.get(c.id) ?? 0) : null;
      return {
        id: c.id,
        name: c.name,
        kind: c.kind,
        budget: c.budget,
        spent: fromCents(spent),
        previousSpent: prior === null ? null : fromCents(prior),
        change: prior ? Math.round(((spent - prior) / prior) * 100) : null,
      };
    },
  );
  return {
    month,
    previous: hasPrevious ? previous : null,
    totals: monthTotals(data, month),
    categories,
  };
}
export type MonthSummary = ReturnType<typeof summarizeMonth>;
