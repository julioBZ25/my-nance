import {
  type FinanceView,
  type FinanceTab,
} from '../../../shared/config/navigation';
import type { Store } from '../../../entities/finance';
export type FeedbackPort = {
  setError: (error: string) => void;
  setNotice: (notice: string) => void;
  flash: (message: string) => void;
};
export type CommitFinance = (next: Store) => Promise<boolean>;
export type Navigate = (view: FinanceView) => void;
export type BudgetNavigation = {
  month: string;
  view: FinanceView;
  step: number;
  setMonth: (month: string) => void;
  setStep: (step: number) => void;
  selectTab: (tab: FinanceTab) => void;
  go: Navigate;
  hideKeyboard: () => void;
  draftReturn: { current: FinanceView };
};
