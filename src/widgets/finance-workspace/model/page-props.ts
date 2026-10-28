import type { WorkspaceContext } from './workspace-context';
export function createPageProps(context: WorkspaceContext) {
  return {
    HomePage: {
      month: context.navigation.month,
      cats: context.selected.cats,
      totals: context.selected.totals,
      pending: context.selected.pending,
      currentBalance: context.selected.currentBalance,
      balanceMode: context.selected.balanceMode,
      today: context.selected.today,
      setTab: context.navigation.selectTab,
      go: context.navigation.go,
      spent: context.selected.spent,
      begin: context.transactions.begin,
      openCategoryMovements: context.navigation.openCategoryMovements,
    },
    MovementsPage: {
      filter: context.navigation.filter,
      cats: context.selected.cats,
      tx: context.selected.tx,
      setFilter: context.navigation.setFilter,
      begin: context.transactions.begin,
      exportCSV: context.actions.exportCSV,
    },
    BudgetPage: {
      cats: context.selected.cats,
      current: context.selected.current,
      totals: context.selected.totals,
      additionalIncome: context.selected.additionalIncome,
      balanceMode: context.selected.balanceMode,
      recoverableSavings: context.selected.recoverableSavings,
      go: context.navigation.go,
      begin: context.transactions.begin,
      changeSituation: context.budget.changeSituation,
      editExistingBudget: context.budget.editExistingBudget,
      spent: context.selected.spent,
      openCategoryMovements: context.navigation.openCategoryMovements,
    },
    SettingsPage: {
      storagePanel: context.storagePanel,
      cloud: context.cloud,
      personal: context.personal,
      go: context.navigation.go,
      exportCSV: context.actions.exportCSV,
      changeSituation: context.budget.changeSituation,
    },
  };
}
