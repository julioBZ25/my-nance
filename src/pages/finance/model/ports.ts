import type { Store, Cat } from '../../../entities/finance';
export type FeedbackPort = {
  setError: (error: string) => void;
  setNotice: (notice: string) => void;
  flash: (message: string) => void;
};
export type CommitFinance = (next: Store) => void;
export type Navigate = (view: string) => void;
export type BudgetNavigation = {
  month: string;
  view: string;
  step: number;
  setMonth: (month: string) => void;
  setStep: (step: number) => void;
  setTab: (tab: string) => void;
  go: Navigate;
  hideKeyboard: () => void;
  draftReturn: { current: string };
};
export type TransactionContext = {
  data: Store;
  month: string;
  cats: Cat[];
  spent: (id: string) => number;
  commit: CommitFinance;
  go: Navigate;
  setError: FeedbackPort['setError'];
  flash: FeedbackPort['flash'];
};
