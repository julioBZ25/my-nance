import type { RefObject } from 'react';
import {
  type Cat,
  type Tx,
  type Month,
  type monthTotals,
} from '../../../entities/finance';
type FinanceTotals = ReturnType<typeof monthTotals>;
export interface FinanceScreenBindings {
  configuredMonths: string[];
  month: string;
  tab: string;
  view: string;
  filter: string;
  step: number;
  toast: string;
  notice: string;
  error: string;
  amount: string;
  description: string;
  category: string;
  date: string;
  editId: string | null;
  undo: string | null;
  balanceDate: string;
  rebase: boolean;
  fresh: boolean;
  catKind: Cat['kind'];
  mode: 'salary' | 'balance';
  income: string;
  draft: Cat[];
  catName: string;
  catValue: string;
  cats: Cat[];
  tx: Tx[];
  current: Month;
  totals: FinanceTotals;
  preview: FinanceTotals;
  additionalIncome: number;
  pending: number;
  available: number;
  budgetFunds: number;
  balanceMode: boolean;
  checkpointMonth: Month | undefined;
  today: Tx[];
  recoverableSavings: number;
  recoverableAtDate: number;
  includedMovements: number;
  hasDraft: boolean;
  hasCurrentMonth: boolean;
  personal: boolean;
  cloud: boolean;
  mainRef: RefObject<HTMLElement | null>;
  setAmount: (value: string) => void;
  setDescription: (value: string) => void;
  setCategory: (value: string) => void;
  setDate: (value: string) => void;
  setBalanceDate: (value: string) => void;
  setIncome: (value: string) => void;
  setCatName: (value: string) => void;
  setCatValue: (value: string) => void;
  setMonth: (value: string) => void;
  setTab: (value: string) => void;
  setFilter: (value: string) => void;
  go: (value: string) => void;
  selectTab: (value: string) => void;
  openCategoryMovements: (value: string) => void;
  removeDraftCategory: (value: string) => void;
  setCatKind: (value: Cat['kind']) => void;
  chooseMode: (value: 'salary' | 'balance') => void;
  spent: (id: string) => number;
  begin: (category?: string, transaction?: Tx) => void;
  beginFixedPayment: (category: Cat) => void;
  changeCategoryBudget: (id: string, value: string) => void;
  changeTransactionType: (type: string) => void;
  back: () => void;
  save: () => void;
  saveBudget: () => void;
  resumeDraft: () => void;
  copyMonth: () => void;
  generateProposal: () => void;
  exportCSV: () => void;
  deleteTransaction: () => void;
  undoLastTransaction: () => void;
  updateStartingBalance: () => void;
  addDraftCategory: () => void;
  continueBudget: () => void;
  startSetup: () => void;
  changeSituation: () => void;
  startEmptyMonth: () => void;
  startPersonalConfiguration: () => void;
  editExistingBudget: () => void;
  editDraftDistribution: () => void;
  continueEditing: () => void;
  keepDraftAndLeave: () => void;
  discardBudgetChanges: () => void;
  requestDraftDiscard: () => void;
  resetDemo: () => void;
  startDemo: () => void;
}
export const shellFields = [
  'configuredMonths',
  'personal',
  'cloud',
  'hasCurrentMonth',
  'month',
  'tab',
  'view',
  'toast',
  'undo',
  'notice',
  'fresh',
  'mainRef',
  'step',
  'go',
  'back',
  'resumeDraft',
  'copyMonth',
  'selectTab',
  'startEmptyMonth',
  'undoLastTransaction',
  'hasDraft',
] as const satisfies readonly (keyof FinanceScreenBindings)[];
export const screenFields = {
  BalanceBreakdownScreen: ['month', 'totals', 'available', 'balanceMode'],
  BudgetReviewScreen: [
    'month',
    'error',
    'balanceDate',
    'rebase',
    'mode',
    'income',
    'draft',
    'preview',
    'budgetFunds',
    'includedMovements',
    'saveBudget',
    'editDraftDistribution',
  ],
  BudgetScreen: [
    'cats',
    'current',
    'totals',
    'additionalIncome',
    'balanceMode',
    'recoverableSavings',
    'go',
    'begin',
    'changeSituation',
    'editExistingBudget',
    'spent',
    'openCategoryMovements',
  ],
  BudgetSetupScreen: [
    'month',
    'view',
    'step',
    'error',
    'balanceDate',
    'rebase',
    'catKind',
    'mode',
    'income',
    'draft',
    'catName',
    'catValue',
    'totals',
    'setBalanceDate',
    'setIncome',
    'setCatName',
    'setCatValue',
    'removeDraftCategory',
    'setCatKind',
    'changeCategoryBudget',
    'generateProposal',
    'updateStartingBalance',
    'addDraftCategory',
    'continueBudget',
  ],
  DeleteTransactionScreen: ['error', 'category', 'go', 'deleteTransaction'],
  DraftResumeScreen: ['resumeDraft', 'requestDraftDiscard'],
  FixedPaymentsScreen: ['cats', 'pending', 'spent', 'beginFixedPayment'],
  HomeScreen: [
    'month',
    'cats',
    'totals',
    'pending',
    'available',
    'balanceMode',
    'today',
    'setTab',
    'go',
    'spent',
    'begin',
    'openCategoryMovements',
  ],
  LeaveBudgetScreen: [
    'continueEditing',
    'keepDraftAndLeave',
    'discardBudgetChanges',
  ],
  MonthPickerScreen: ['configuredMonths', 'setMonth', 'go'],
  MovementsScreen: ['filter', 'cats', 'tx', 'setFilter', 'begin', 'exportCSV'],
  PersonalStartScreen: ['go', 'exportCSV', 'startPersonalConfiguration'],
  ProfileScreen: ['cloud', 'personal', 'go', 'exportCSV', 'changeSituation'],
  ResetDemoScreen: ['go', 'resetDemo'],
  SituationScreen: ['mode', 'chooseMode', 'startSetup'],
  TransactionScreen: [
    'month',
    'error',
    'amount',
    'description',
    'category',
    'date',
    'editId',
    'cats',
    'balanceMode',
    'checkpointMonth',
    'recoverableAtDate',
    'setAmount',
    'setDescription',
    'setCategory',
    'setDate',
    'go',
    'changeTransactionType',
    'save',
  ],
  WelcomeScreen: ['cloud', 'startPersonalConfiguration', 'startDemo'],
} as const satisfies Record<string, readonly (keyof FinanceScreenBindings)[]>;
export type FinanceShellProps = Pick<
  FinanceScreenBindings,
  (typeof shellFields)[number]
>;
export type BalanceBreakdownScreenProps = Pick<
  FinanceScreenBindings,
  (typeof screenFields.BalanceBreakdownScreen)[number]
>;
export type BudgetReviewScreenProps = Pick<
  FinanceScreenBindings,
  (typeof screenFields.BudgetReviewScreen)[number]
>;
export type BudgetScreenProps = Pick<
  FinanceScreenBindings,
  (typeof screenFields.BudgetScreen)[number]
>;
export type BudgetSetupScreenProps = Pick<
  FinanceScreenBindings,
  (typeof screenFields.BudgetSetupScreen)[number]
>;
export type DeleteTransactionScreenProps = Pick<
  FinanceScreenBindings,
  (typeof screenFields.DeleteTransactionScreen)[number]
>;
export type DraftResumeScreenProps = Pick<
  FinanceScreenBindings,
  (typeof screenFields.DraftResumeScreen)[number]
>;
export type FixedPaymentsScreenProps = Pick<
  FinanceScreenBindings,
  (typeof screenFields.FixedPaymentsScreen)[number]
>;
export type HomeScreenProps = Pick<
  FinanceScreenBindings,
  (typeof screenFields.HomeScreen)[number]
>;
export type LeaveBudgetScreenProps = Pick<
  FinanceScreenBindings,
  (typeof screenFields.LeaveBudgetScreen)[number]
>;
export type MonthPickerScreenProps = Pick<
  FinanceScreenBindings,
  (typeof screenFields.MonthPickerScreen)[number]
>;
export type MovementsScreenProps = Pick<
  FinanceScreenBindings,
  (typeof screenFields.MovementsScreen)[number]
>;
export type PersonalStartScreenProps = Pick<
  FinanceScreenBindings,
  (typeof screenFields.PersonalStartScreen)[number]
>;
export type ProfileScreenProps = Pick<
  FinanceScreenBindings,
  (typeof screenFields.ProfileScreen)[number]
>;
export type ResetDemoScreenProps = Pick<
  FinanceScreenBindings,
  (typeof screenFields.ResetDemoScreen)[number]
>;
export type SituationScreenProps = Pick<
  FinanceScreenBindings,
  (typeof screenFields.SituationScreen)[number]
>;
export type TransactionScreenProps = Pick<
  FinanceScreenBindings,
  (typeof screenFields.TransactionScreen)[number]
>;
export type WelcomeScreenProps = Pick<
  FinanceScreenBindings,
  (typeof screenFields.WelcomeScreen)[number]
>;
