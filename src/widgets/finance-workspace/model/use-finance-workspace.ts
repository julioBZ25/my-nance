import type { WorkspaceServices } from './workspace-services';
import { createPageProps } from './page-props';
import { createFlowProps } from './flow-props';
import { createShellProps } from './shell-props';
import type { WorkspaceContext } from './workspace-context';
import { initialNavigation } from './initial-navigation';
import { createWorkspaceActions } from './workspace-actions';
import { useFinanceFeedback } from './use-finance-feedback';
import { useFinanceStore } from './use-finance-store';
import { useFinanceNavigation } from './use-finance-navigation';
import { useTransactionController } from '../../../features/manage-transaction';
import { useBudgetController } from '../../../features/configure-budget';
import { selectFinanceMonth } from './select-finance-month';
export function useFinanceWorkspace(services?: WorkspaceServices) {
  const feedback = useFinanceFeedback();
  const store = useFinanceStore(feedback.setNotice, services?.repository);
  const navigation = useFinanceNavigation(
    initialNavigation(services),
    feedback.clearError,
    services?.routing,
  );
  const selected = selectFinanceMonth(store.data, navigation.month);
  const transactions = useTransactionController({
    data: store.data,
    month: navigation.month,
    cats: selected.cats,
    spent: selected.spent,
    commit: store.commit,
    go: navigation.go,
    setError: feedback.setError,
    flash: feedback.flash,
  });
  const budget = useBudgetController({
    data: store.data,
    navigation,
    selected,
    commit: store.commit,
    feedback,
    onPrepare: transactions.clearUndo,
    repository: services?.drafts,
  });
  const actions = createWorkspaceActions({
    cloud: !!services?.cloud,
    data: store.data,
    month: navigation.month,
    commit: store.commit,
    clearDraft: budget.clearDraft,
    setMonth: navigation.setMonth,
    go: navigation.go,
    flash: feedback.flash,
    setNotice: feedback.setNotice,
  });
  const context: WorkspaceContext = {
    data: store.data,
    feedback,
    selected,
    navigation,
    transactions,
    budget,
    actions,
    webNavigation: !!services?.routing,
    storagePanel: services?.storagePanel,
    accountPanel: services?.accountPanel,
    personal: !!store.data.personal,
    cloud: !!services?.cloud,
    hasCurrentMonth: !!selected.current,
    configuredMonths: Object.keys(store.data.months),
  };
  return {
    shell: createShellProps(context),
    screens: { ...createPageProps(context), ...createFlowProps(context) },
  };
}
