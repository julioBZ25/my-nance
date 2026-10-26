import {
  type NavigateFinance,
  type SelectFinanceTab,
} from '../../../shared/config/navigation';
import type { Cat, Tx, monthTotals } from '../../../entities/finance';
type FinanceTotals = ReturnType<typeof monthTotals>;
export interface HomePageProps {
  month: string;
  cats: Cat[];
  totals: FinanceTotals;
  pending: number;
  currentBalance: number;
  balanceMode: boolean;
  today: Tx[];
  setTab: SelectFinanceTab;
  go: NavigateFinance;
  spent: (id: string) => number;
  begin: (category?: string, transaction?: Tx) => void;
  openCategoryMovements: (value: string) => void;
}
