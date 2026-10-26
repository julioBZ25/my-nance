import type { WorkspaceServices } from './workspace-services';
import { pickFields, createScreenProps } from './screen-props';
import { shellFields } from './screen-contracts';
import { readDraft } from '../../../features/configure-budget';
import {
  hasFinance,
  isExploring,
  seed,
  exploreDemo,
} from '../../../entities/finance';
import { exportTransactions } from '../../../features/export-transactions';
import { useFinanceFeedback } from './useFinanceFeedback';
import { useFinanceStore } from './useFinanceStore';
import { useFinanceNavigation } from './useFinanceNavigation';
import { useTransactionController } from './useTransactionController';
import { useBudgetController } from './useBudgetController';
import { selectFinanceMonth } from './selectFinanceMonth';
import type { FinanceScreenBindings } from './screen-contracts';
function initialNavigation(services?: WorkspaceServices) {
  const draft = services ? services.drafts.read() : readDraft();
  if (services)
    return {
      month: draft?.month || services.initialMonth,
      view: draft ? 'draftresume' : services.configured ? 'main' : 'welcome',
    };
  try {
    return {
      month: draft?.month || '2026-10',
      view: draft
        ? 'draftresume'
        : hasFinance() || isExploring()
          ? 'main'
          : 'welcome',
    };
  } catch {
    return { month: '2026-10', view: 'welcome' };
  }
}

export function useFinanceWorkspace(services?: WorkspaceServices) {
  const feedback = useFinanceFeedback();
  const store = useFinanceStore(feedback.setNotice, services?.repository);
  const navigation = useFinanceNavigation(
    initialNavigation(services),
    feedback.clearError,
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
  function resetDemo() {
    if (services?.cloud) return;
    budget.clearDraft();
    store.commit(seed());
    navigation.setMonth('2026-10');
    navigation.go('main');
    feedback.flash('Demo restablecida');
  }
  function startDemo() {
    if (services?.cloud) return;
    try {
      exploreDemo();
    } catch {}
    navigation.go('main');
  }
  function exportCSV() {
    exportTransactions(store.data);
  }
  const bindings: FinanceScreenBindings = {
    ...feedback,
    ...selected,
    ...navigation,
    ...transactions,
    ...budget,
    resetDemo,
    startDemo,
    exportCSV,
    personal: !!store.data.personal,
    cloud: !!services?.cloud,
    hasCurrentMonth: !!selected.current,
    configuredMonths: Object.keys(store.data.months),
  };
  return {
    shell: pickFields(bindings, shellFields),
    screens: createScreenProps(bindings),
  };
}
