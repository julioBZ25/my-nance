import type { Cat, Tx, Month, Store } from './types';
import { cents, toCents, fromCents } from '../../../shared/lib';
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
function balanceLedger(data: Store, month: string) {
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
  const movements = data.tx.filter(
    (t) => t.date >= start && t.date.slice(0, 7) <= month && !covered.has(t.id),
  );
  return { reference: (entry?.openingBalance || 0) + salary, movements };
}
type Flow = 'income' | 'withdrawal' | 'saving' | 'expense';
type FlowSums = Record<Flow, number>;
function categoryKinds(cats: Cat[]) {
  return new Map(cats.map((c) => [c.id, c.kind]));
}
function flowOf(t: Tx, kinds: Map<string, Cat['kind']>): Flow {
  if (t.kind === 'income') return 'income';
  if (t.kind === 'withdrawal') return 'withdrawal';
  if (t.kind === 'saving' || kinds.get(t.category) === 'saving')
    return 'saving';
  return 'expense';
}
function sumFlows(transactions: Tx[], kinds: Map<string, Cat['kind']>) {
  const sums: FlowSums = { income: 0, withdrawal: 0, saving: 0, expense: 0 };
  for (const t of transactions) sums[flowOf(t, kinds)] += toCents(t.amount);
  return sums;
}
export function remainingBalance(data: Store, month: string): number {
  const ledger = balanceLedger(data, month);
  return fromCents(
    ledger.movements.reduce(
      (sum, t) => sum + (isCredit(t) ? toCents(t.amount) : -toCents(t.amount)),
      toCents(ledger.reference),
    ),
  );
}
export function savedBalance(data: Store, date: string, excludeId?: string) {
  const kindsByMonth = new Map<string, Map<string, Cat['kind']>>();
  const kindsFor = (month: string) => {
    let kinds = kindsByMonth.get(month);
    if (!kinds) {
      kinds = categoryKinds(data.months[month]?.cats || []);
      kindsByMonth.set(month, kinds);
    }
    return kinds;
  };
  return fromCents(
    data.tx
      .filter((t) => t.date <= date && t.id !== excludeId)
      .reduce((sum, t) => {
        const flow = flowOf(t, kindsFor(t.date.slice(0, 7)));
        return flow === 'withdrawal'
          ? sum - toCents(t.amount)
          : flow === 'saving'
            ? sum + toCents(t.amount)
            : sum;
      }, 0),
  );
}
export function monthTotals(data: Store, month: string) {
  const current = data.months[month];
  const cats = current?.cats || [];
  const kinds = categoryKinds(cats);
  const balanceMode = current?.mode === 'balance';
  const tx = data.tx.filter((t) => t.date.slice(0, 7) === month);
  const flows = sumFlows(tx, kinds);
  const paidByCategory = new Map<string, number>();
  for (const t of tx)
    if (!isCredit(t))
      paidByCategory.set(
        t.category,
        (paidByCategory.get(t.category) ?? 0) + toCents(t.amount),
      );
  const pending = cats
    .filter((c) => c.kind === 'fixed')
    .reduce(
      (sum, c) =>
        sum + Math.max(0, toCents(c.budget) - (paidByCategory.get(c.id) ?? 0)),
      0,
    );
  const balance = remainingBalance(data, month);
  const balanceCents = toCents(balance);
  const plan = toCents(planTotal(cats));
  const planned = balanceMode ? plan : toCents(current?.income || 0);
  const spent = flows.expense + flows.saving;
  const currentBalance = balanceMode
    ? balanceCents
    : planned + flows.income + flows.withdrawal - spent;
  const applied = balanceMode
    ? sumFlows(
        balanceLedger(data, month).movements.filter(
          (t) => t.date.slice(0, 7) === month,
        ),
        kinds,
      )
    : flows;
  const reference =
    currentBalance -
    applied.income -
    applied.withdrawal +
    applied.expense +
    applied.saving;
  const shortfall = Math.max(
    0,
    balanceMode
      ? plan - spent - balanceCents
      : plan - planned - flows.income - flows.withdrawal,
  );
  const unallocated = balanceMode
    ? balanceCents -
      Math.max(0, planned + flows.income + flows.withdrawal - spent)
    : planned - plan;
  return {
    unallocated: fromCents(unallocated),
    additional: fromCents(flows.income),
    pending: fromCents(pending),
    balance,
    currentBalance: fromCents(currentBalance),
    cashflow: {
      reference: fromCents(reference),
      additional: fromCents(applied.income),
      recovered: fromCents(applied.withdrawal),
      expenses: fromCents(applied.expense),
      savings: fromCents(applied.saving),
    },
    expenses: fromCents(flows.expense),
    savings: fromCents(flows.saving),
    recovered: fromCents(flows.withdrawal),
    planned: fromCents(planned),
    shortfall: fromCents(shortfall),
  };
}
