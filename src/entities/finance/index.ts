export { openLocalFinance } from './api/indexed-db-repository';
export type { Cat, Tx, Month, Store } from './model/types';
export { base, seed } from './model/demo';
export {
  isIncome,
  isCredit,
  planTotal,
  copyBudget,
  checkpoint,
  remainingBalance,
  savedBalance,
  monthTotals,
} from './model/calculations';
export {
  loadFinance,
  saveFinance,
  hasFinance,
  isExploring,
  exploreDemo,
} from './api/local-storage';

export type { FinanceRepository } from './model/types';
export { assertFinanceStore } from './model/validate-store';
export {
  createCloudFinanceRepository,
  type CloudSnapshot,
} from './api/supabase-repository';
export {
  summarizeMonth,
  type MonthSummary,
  type CategorySummary,
} from './model/month-summary';
