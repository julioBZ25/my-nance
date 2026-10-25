import type { Cat, Tx, Month, Store } from './types';
import { cents } from '../../../shared/lib';
export const isIncome = (t: Tx) => t.kind === 'income';
export const isCredit = (t: Tx) => isIncome(t) || t.kind === 'withdrawal';
export const planTotal = (cats: Cat[]) =>
  cents(cats.reduce((s, c) => s + c.budget, 0));
export function copyBudget(source: Month): Month {
  return {
    income: source.income,
    mode: source.mode,
    cats: structuredClone(source.cats),
  };
}
export function checkpoint(data: Store, date: string, amount: number) {
  return {
    openingBalance: cents(amount),
    balanceDate: date,
    coveredTxIds: data.tx.filter((t) => t.date <= date).map((t) => t.id),
  };
}
export function remainingBalance(data: Store, month: string): number {
  const keys = Object.keys(data.months)
    .filter((k) => k <= month)
    .sort();
  const anchor = keys
    .filter((k) => data.months[k].openingBalance !== undefined)
    .at(-1);
  const entry = anchor ? data.months[anchor] : undefined;
  const start = entry?.balanceDate || (anchor || keys[0] || month) + '-01';
  const covered = new Set(entry?.coveredTxIds || []);
  const salary = keys
    .filter(
      (k) =>
        k + '-01' >= start &&
        !(k === anchor && data.months[k].mode === 'balance'),
    )
    .reduce(
      (s, k) =>
        s + (data.months[k].mode === 'balance' ? 0 : data.months[k].income),
      0,
    );
  const movements = data.tx
    .filter(
      (t) =>
        t.date >= start && t.date.slice(0, 7) <= month && !covered.has(t.id),
    )
    .reduce((s, t) => s + (isCredit(t) ? t.amount : -t.amount), 0);
  return cents((entry?.openingBalance || 0) + salary + movements);
}
export function savedBalance(data: Store, date: string, excludeId?: string) {
  return cents(
    data.tx
      .filter((t) => t.date <= date && t.id !== excludeId)
      .reduce((s, t) => {
        const cat = data.months[t.date.slice(0, 7)]?.cats.find(
          (c) => c.id === t.category,
        );
        return (
          s +
          (t.kind === 'withdrawal'
            ? -t.amount
            : t.kind === 'saving' || (!isCredit(t) && cat?.kind === 'saving')
              ? t.amount
              : 0)
        );
      }, 0),
  );
}
export function monthTotals(data: Store, month: string) {
  const current = data.months[month];
  const cats = current?.cats || [];
  const tx = data.tx.filter((t) => t.date.slice(0, 7) === month);
  const additional = tx.filter(isIncome).reduce((s, t) => s + t.amount, 0);
  const recovered = tx
    .filter((t) => t.kind === 'withdrawal')
    .reduce((s, t) => s + t.amount, 0);
  const expenses = tx
    .filter(
      (t) =>
        !isCredit(t) &&
        t.kind !== 'saving' &&
        cats.find((c) => c.id === t.category)?.kind !== 'saving',
    )
    .reduce((s, t) => s + t.amount, 0);
  const savings = tx
    .filter(
      (t) =>
        !isCredit(t) &&
        (t.kind === 'saving' ||
          cats.find((c) => c.id === t.category)?.kind === 'saving'),
    )
    .reduce((s, t) => s + t.amount, 0);
  const spent = expenses + savings;
  const pending = cats
    .filter((c) => c.kind === 'fixed')
    .reduce(
      (s, c) =>
        s +
        Math.max(
          0,
          c.budget -
            tx
              .filter((t) => !isCredit(t) && t.category === c.id)
              .reduce((a, t) => a + t.amount, 0),
        ),
      0,
    );
  const balance = remainingBalance(data, month);
  const planned =
    current?.mode === 'balance' ? planTotal(cats) : current?.income || 0;
  const planAvailable = planned + additional + recovered - spent - pending;
  const available = cents(
    current?.mode === 'balance'
      ? Math.min(planAvailable, balance - pending)
      : planAvailable,
  );
  const shortfall = cents(
    Math.max(
      0,
      current?.mode === 'balance'
        ? planTotal(cats) - spent - balance
        : planTotal(cats) - planned - additional - recovered,
    ),
  );
  const unallocated = cents(
    current?.mode === 'balance'
      ? balance - Math.max(0, planned + additional + recovered - spent)
      : planned - planTotal(cats),
  );
  return {
    unallocated,
    additional: cents(additional),
    pending: cents(pending),
    balance,
    available,
    expenses: cents(expenses),
    savings: cents(savings),
    recovered: cents(recovered),
    planned,
    shortfall,
  };
}
