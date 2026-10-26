import {
  type FinanceView,
  type FinanceTab,
} from '../../../shared/config/navigation';
import type { FinanceRepository } from '../../../entities/finance';
import type { BudgetDraftRepository } from '../../../features/configure-budget';
export type WorkspaceServices = {
  repository: FinanceRepository;
  drafts: BudgetDraftRepository;
  configured: boolean;
  initialMonth: string;
  cloud: boolean;
  routing?: {
    read: () => { tab: FinanceTab; view: FinanceView };
    subscribe: (listener: () => void) => () => void;
    navigate: (tab: FinanceTab, view: FinanceView) => void;
  };
};
