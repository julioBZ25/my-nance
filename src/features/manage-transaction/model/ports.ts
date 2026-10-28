import { type FinanceView } from '../../../shared/config/navigation';
import type { Store, Cat } from '../../../entities/finance';
export type TransactionContext = {
  data: Store;
  month: string;
  cats: Cat[];
  spent: (id: string) => number;
  commit: (next: Store) => Promise<boolean>;
  go: (view: FinanceView) => void;
  setError: (error: string) => void;
  flash: (message: string) => void;
};
