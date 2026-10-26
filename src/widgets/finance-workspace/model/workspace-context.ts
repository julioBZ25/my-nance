import type { useFinanceFeedback } from './use-finance-feedback';
import type { useFinanceNavigation } from './use-finance-navigation';
import type { selectFinanceMonth } from './select-finance-month';
import type { createWorkspaceActions } from './workspace-actions';
import type { useTransactionController } from '../../../features/manage-transaction';
import type { useBudgetController } from '../../../features/configure-budget';
export type WorkspaceContext = {
  feedback: ReturnType<typeof useFinanceFeedback>;
  navigation: ReturnType<typeof useFinanceNavigation>;
  selected: ReturnType<typeof selectFinanceMonth>;
  actions: ReturnType<typeof createWorkspaceActions>;
  transactions: ReturnType<typeof useTransactionController>;
  budget: ReturnType<typeof useBudgetController>;
  personal: boolean;
  cloud: boolean;
  hasCurrentMonth: boolean;
  configuredMonths: string[];
};
