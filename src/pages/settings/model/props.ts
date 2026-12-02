import type { ReactNode } from 'react';
import { type NavigateFinance } from '../../../shared/config/navigation';
export interface SettingsPageProps {
  storagePanel?: ReactNode;
  accountPanel?: ReactNode;
  cloud: boolean;
  personal: boolean;
  go: NavigateFinance;
  exportCSV: () => void;
  exportBackup: () => void;
  importBackup: (file: File) => Promise<void>;
  changeSituation: () => void;
}
