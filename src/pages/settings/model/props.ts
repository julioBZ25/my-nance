import { type NavigateFinance } from '../../../shared/config/navigation';
export interface SettingsPageProps {
  cloud: boolean;
  personal: boolean;
  go: NavigateFinance;
  exportCSV: () => void;
  changeSituation: () => void;
}
