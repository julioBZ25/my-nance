import { type NavigateFinance } from '../../../shared/config/navigation';
import type { Cat, Tx, Month, monthTotals } from '../../../entities/finance';
type FinanceTotals = ReturnType<typeof monthTotals>;
export interface BudgetPageProps {
  cats: Cat[];
  current: Month;
  totals: FinanceTotals;
  additionalIncome: number;
  balanceMode: boolean;
  recoverableSavings: number;
  go: NavigateFinance;
  begin: (category?: string, transaction?: Tx) => void;
  changeSituation: () => void;
  editExistingBudget: () => void;
  spent: (id: string) => number;
  openCategoryMovements: (value: string) => void;
}
