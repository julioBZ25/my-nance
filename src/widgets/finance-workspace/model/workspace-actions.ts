import { financeViews } from '../../../shared/config/navigation';
import { shiftMonth } from '../../../shared/lib';
import { seed, exploreDemo, type Store } from '../../../entities/finance';
import { exportTransactions } from '../../../features/export-transactions';
import type { CommitFinance, Navigate, FeedbackPort } from './ports';
type WorkspaceActionsContext = {
  cloud: boolean;
  data: Store;
  month: string;
  commit: CommitFinance;
  clearDraft: () => void;
  setMonth: (month: string) => void;
  go: Navigate;
  flash: FeedbackPort['flash'];
};
export function createWorkspaceActions({
  cloud,
  data,
  month,
  commit,
  clearDraft,
  setMonth,
  go,
  flash,
}: WorkspaceActionsContext) {
  return {
    async resetDemo() {
      if (cloud) return;
      clearDraft();
      if (!(await commit(seed()))) return;
      setMonth('2026-10');
      go(financeViews.main);
      flash('Demo restablecida');
    },
    startDemo() {
      if (cloud) return;
      try {
        exploreDemo();
      } catch {}
      go(financeViews.main);
    },
    prepareNextMonth() {
      setMonth(shiftMonth(month, 1));
      go(financeViews.main);
    },
    exportCSV() {
      exportTransactions(data);
    },
  };
}
