import { type FinanceView } from '../../../shared/config/navigation';
import type { Cat, monthTotals } from '../../../entities/finance';
type FinanceTotals = ReturnType<typeof monthTotals>;
export interface BudgetSetupScreenProps {
  month: string;
  view: FinanceView;
  step: number;
  error: string;
  proposalMessage?: string;
  proposalConfirmation: boolean;
  confirmProposal: () => void;
  cancelProposal: () => void;
  budgetFunds: number;
  preview: FinanceTotals;
  balanceDate: string;
  rebase: boolean;
  catKind: Cat['kind'];
  mode: 'salary' | 'balance';
  income: string;
  draft: Cat[];
  catName: string;
  catValue: string;
  totals: FinanceTotals;
  setBalanceDate: (value: string) => void;
  setIncome: (value: string) => void;
  setCatName: (value: string) => void;
  setCatValue: (value: string) => void;
  removeDraftCategory: (value: string) => void;
  setCatKind: (value: Cat['kind']) => void;
  changeCategoryBudget: (id: string, value: string) => void;
  generateProposal: () => void;
  updateStartingBalance: () => void;
  addDraftCategory: () => void;
  continueBudget: () => void;
}

export interface BudgetReviewScreenProps {
  month: string;
  error: string;
  balanceDate: string;
  rebase: boolean;
  mode: 'salary' | 'balance';
  income: string;
  draft: Cat[];
  preview: FinanceTotals;
  budgetFunds: number;
  includedMovements: number;
  saveBudget: () => void;
  editDraftDistribution: () => void;
}

export interface SituationScreenProps {
  mode: 'salary' | 'balance';
  chooseMode: (value: 'salary' | 'balance') => void;
  startSetup: () => void;
}

export interface LeaveBudgetScreenProps {
  continueEditing: () => void;
  keepDraftAndLeave: () => void;
  discardBudgetChanges: () => void;
}

export interface DraftResumeScreenProps {
  resumeDraft: () => void;
  requestDraftDiscard: () => void;
}
