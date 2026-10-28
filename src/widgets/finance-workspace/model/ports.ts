import { type FinanceView } from '../../../shared/config/navigation';
import type { Store } from '../../../entities/finance';
export type FeedbackPort = {
  setError: (error: string) => void;
  setNotice: (notice: string) => void;
  flash: (message: string) => void;
};
export type CommitFinance = (next: Store) => Promise<boolean>;
export type Navigate = (view: FinanceView) => void;
