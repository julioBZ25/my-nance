import { financeViews } from '../../../shared/config/navigation';
import { shiftMonth, todayDate } from '../../../shared/lib';
import {
  downloadBackupFile,
  parseBackupFile,
} from '../../../features/backup-finance';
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
  setNotice: FeedbackPort['setNotice'];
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
  setNotice,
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
    exportBackup() {
      downloadBackupFile(data);
    },
    async importBackup(file: File) {
      let next: Store;
      try {
        next = parseBackupFile(await file.text());
      } catch (error) {
        setNotice(
          error instanceof Error
            ? error.message
            : 'No se pudo leer el respaldo.',
        );
        return;
      }
      if (
        !window.confirm(
          'Restaurar este respaldo reemplazará todos tus meses y movimientos actuales. ¿Continuar?',
        )
      )
        return;
      if (!(await commit(next))) return;
      setMonth(
        Object.keys(next.months).sort().at(-1) ?? todayDate().slice(0, 7),
      );
      go(financeViews.main);
      flash('Respaldo restaurado');
    },
    exportCSV() {
      exportTransactions(data);
    },
  };
}
