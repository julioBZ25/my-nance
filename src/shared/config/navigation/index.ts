export const appPaths = {
  login: '/login',
  home: '/',
  movements: '/movimientos',
  budget: '/presupuesto',
  settings: '/configuracion',
} as const;
export type AppPath = (typeof appPaths)[keyof typeof appPaths];
export const financeTabs = {
  home: 'Inicio',
  movements: 'Movimientos',
  budget: 'Presupuesto',
} as const;
export type FinanceTab = (typeof financeTabs)[keyof typeof financeTabs];
export const financeViews = {
  main: 'main',
  transaction: 'register',
  deleteTransaction: 'delete',
  monthPicker: 'months',
  fixedPayments: 'fixed',
  budgetSituation: 'situation',
  budgetSetup: 'setup',
  budgetEdit: 'editbudget',
  budgetReview: 'reviewbudget',
  welcome: 'welcome',
  personalStart: 'startpersonal',
  draftResume: 'draftresume',
  leaveBudget: 'leavebudget',
  balanceBreakdown: 'breakdown',
  monthSummary: 'summary',
  settings: 'profile',
  resetDemo: 'reset',
} as const;
export type FinanceView = (typeof financeViews)[keyof typeof financeViews];
export type NavigateFinance = (view: FinanceView) => void;
export type SelectFinanceTab = (tab: FinanceTab) => void;
export function isFinanceView(value: unknown): value is FinanceView {
  return Object.values(financeViews).some((view) => view === value);
}
export function isBudgetView(view: FinanceView) {
  return (
    view === financeViews.budgetSituation ||
    view === financeViews.budgetSetup ||
    view === financeViews.budgetEdit ||
    view === financeViews.budgetReview
  );
}
