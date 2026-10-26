import {
  type FinanceView,
  financeViews,
} from '../../../shared/config/navigation';
import type { WorkspaceServices } from './workspace-services';
import { readDraft } from '../../../features/configure-budget';
import { hasFinance, isExploring } from '../../../entities/finance';
export function initialNavigation(services?: WorkspaceServices): {
  month: string;
  view: FinanceView;
} {
  const draft = services ? services.drafts.read() : readDraft();
  if (services)
    return {
      month: draft?.month || services.initialMonth,
      view: draft
        ? financeViews.draftResume
        : services.configured
          ? financeViews.main
          : financeViews.welcome,
    };
  try {
    return {
      month: draft?.month || '2026-10',
      view: draft
        ? financeViews.draftResume
        : hasFinance() || isExploring()
          ? financeViews.main
          : financeViews.welcome,
    };
  } catch {
    return { month: '2026-10', view: financeViews.welcome };
  }
}
