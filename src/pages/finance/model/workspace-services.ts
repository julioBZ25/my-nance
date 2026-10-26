import type { FinanceRepository } from '../../../entities/finance';
import type { BudgetDraftRepository } from '../../../features/configure-budget';
export type WorkspaceServices = {
  repository: FinanceRepository;
  drafts: BudgetDraftRepository;
  configured: boolean;
  initialMonth: string;
  cloud: boolean;
};
