import { lazy } from 'react';
import { financeViews } from '../../../shared/config/navigation';
const LeaveBudgetScreen = lazy(() =>
  import('../../../features/configure-budget/ui').then((module) => ({
    default: module.LeaveBudgetScreen,
  })),
);
const DraftResumeScreen = lazy(() =>
  import('../../../features/configure-budget/ui').then((module) => ({
    default: module.DraftResumeScreen,
  })),
);
const BudgetReviewScreen = lazy(() =>
  import('../../../features/configure-budget/ui').then((module) => ({
    default: module.BudgetReviewScreen,
  })),
);
const BudgetSetupScreen = lazy(() =>
  import('../../../features/configure-budget/ui').then((module) => ({
    default: module.BudgetSetupScreen,
  })),
);
const SituationScreen = lazy(() =>
  import('../../../features/configure-budget/ui').then((module) => ({
    default: module.SituationScreen,
  })),
);
const DeleteTransactionScreen = lazy(() =>
  import('../../../features/manage-transaction/ui').then((module) => ({
    default: module.DeleteTransactionScreen,
  })),
);
const TransactionScreen = lazy(() =>
  import('../../../features/manage-transaction/ui').then((module) => ({
    default: module.TransactionScreen,
  })),
);
import { ArrowLeftIcon } from '@radix-ui/react-icons';
import type { FinanceShellProps } from '../model/shell-props';
import type { ScreenProps } from '../model/workspace-props';
import type { FinanceViews } from '../model/finance-views';
import { ResetDemoScreen } from './account/ResetDemoScreen';
import { BalanceBreakdownScreen } from './balance/BalanceBreakdownScreen';
import { PersonalStartScreen } from './onboarding/PersonalStartScreen';
import { WelcomeScreen } from './onboarding/WelcomeScreen';
import { FixedPaymentsScreen } from './budget/FixedPaymentsScreen';
import { MonthPickerScreen } from './period/MonthPickerScreen';
import { MonthSummaryScreen } from './period/MonthSummaryScreen';
export function FinanceFlowContent({
  shell,
  screens,
  views,
}: {
  shell: FinanceShellProps;
  screens: ScreenProps;
  views: FinanceViews;
}) {
  const { SettingsPage } = views;
  const { view, back } = shell;
  return (
    <>
      {!(shell.webNavigation && view === financeViews.settings) && (
        <header className="sub-header">
          <button aria-label="Volver" onClick={back}>
            <ArrowLeftIcon />
          </button>
          <span>My-nance</span>
        </header>
      )}
      {view === financeViews.transaction && (
        <TransactionScreen {...screens.TransactionScreen} />
      )}
      {view === financeViews.deleteTransaction && (
        <DeleteTransactionScreen {...screens.DeleteTransactionScreen} />
      )}
      {view === financeViews.monthPicker && (
        <MonthPickerScreen {...screens.MonthPickerScreen} />
      )}
      {view === financeViews.fixedPayments && (
        <FixedPaymentsScreen {...screens.FixedPaymentsScreen} />
      )}
      {view === financeViews.budgetSituation && (
        <SituationScreen {...screens.SituationScreen} />
      )}
      {(view === financeViews.budgetSetup ||
        view === financeViews.budgetEdit) && (
        <BudgetSetupScreen {...screens.BudgetSetupScreen} />
      )}
      {view === financeViews.budgetReview && (
        <BudgetReviewScreen {...screens.BudgetReviewScreen} />
      )}
      {view === financeViews.welcome && (
        <WelcomeScreen {...screens.WelcomeScreen} />
      )}
      {view === financeViews.personalStart && (
        <PersonalStartScreen {...screens.PersonalStartScreen} />
      )}
      {view === financeViews.draftResume && (
        <DraftResumeScreen {...screens.DraftResumeScreen} />
      )}
      {view === financeViews.leaveBudget && (
        <LeaveBudgetScreen {...screens.LeaveBudgetScreen} />
      )}
      {view === financeViews.balanceBreakdown && (
        <BalanceBreakdownScreen {...screens.BalanceBreakdownScreen} />
      )}
      {view === financeViews.monthSummary && (
        <MonthSummaryScreen {...screens.MonthSummaryScreen} />
      )}
      {view === financeViews.settings && (
        <SettingsPage {...screens.SettingsPage} />
      )}
      {view === financeViews.resetDemo && (
        <ResetDemoScreen {...screens.ResetDemoScreen} />
      )}
    </>
  );
}
