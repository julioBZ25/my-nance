import {
  type Store,
  type Month,
  type Cat,
  checkpoint,
} from '../../../entities/finance';
import { cents, validDate } from '../../../shared/lib';
export type BudgetValues = {
  mode: 'salary' | 'balance';
  income: string;
  draft: Cat[];
  fresh: boolean;
  rebase: boolean;
  balanceDate: string;
};
export function validateBudget(
  values: BudgetValues,
  month: string,
  remaining: number,
): string | null {
  const funds =
    values.mode === 'salary' || values.rebase
      ? Number(values.income)
      : remaining;
  if (
    !Number.isFinite(funds) ||
    (values.rebase && funds < 0) ||
    (values.mode === 'salary' && funds <= 0)
  )
    return values.mode === 'balance'
      ? 'Indica un saldo válido, igual o mayor a cero.'
      : 'Ingresa un sueldo neto mayor a cero.';
  if (
    values.mode === 'balance' &&
    values.rebase &&
    (!validDate(values.balanceDate) || !values.balanceDate.startsWith(month))
  )
    return 'La fecha del saldo debe pertenecer al mes seleccionado.';
  if (values.draft.some((c) => !Number.isFinite(c.budget) || c.budget < 0))
    return 'Revisa los montos de tus categorías.';
  return null;
}
export function previewBudget(
  data: Store,
  month: string,
  values: BudgetValues,
): Store {
  const { mode, income, draft, fresh, rebase, balanceDate } = values;
  const next: Month = {
    ...(fresh ? {} : data.months[month]),
    income: mode === 'salary' ? cents(Number(income) || 0) : 0,
    mode,
    cats: draft,
  };
  if (
    mode === 'balance' &&
    rebase &&
    Number.isFinite(Number(income)) &&
    validDate(balanceDate)
  )
    Object.assign(
      next,
      checkpoint(
        fresh ? { months: {}, tx: [] } : data,
        balanceDate,
        Number(income),
      ),
    );
  return {
    ...data,
    ...(fresh ? { personal: true, months: {}, tx: [] } : {}),
    months: { ...(fresh ? {} : data.months), [month]: next },
  };
}
export function createBudgetCategory(
  name: string,
  amount: string,
  kind: Cat['kind'],
): { error: string } | { category: Cat } {
  const n = Number(amount);
  if (!name.trim() || !Number.isFinite(n) || n < 0 || !amount)
    return { error: 'Indica un concepto y un monto válido.' };
  return {
    category: {
      id: 'cat-' + Date.now(),
      name: name.trim(),
      budget: cents(n),
      kind,
      icon: 3,
    },
  };
}
export function updateCategoryBudget(
  categories: Cat[],
  id: string,
  value: string,
) {
  return categories.map((c) =>
    c.id === id ? { ...c, budget: Math.max(0, Number(value) || 0) } : c,
  );
}
