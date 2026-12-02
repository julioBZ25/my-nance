import { type NavigateFinance } from '../../../shared/config/navigation';
import type { Cat, Month } from '../../../entities/finance';
export interface TransactionScreenProps {
  month: string;
  error: string;
  amount: string;
  description: string;
  category: string;
  date: string;
  editId: string | null;
  cats: Cat[];
  frequentCategories: Cat[];
  balanceMode: boolean;
  checkpointMonth: Month | undefined;
  recoverableAtDate: number;
  setAmount: (value: string) => void;
  setDescription: (value: string) => void;
  setCategory: (value: string) => void;
  setDate: (value: string) => void;
  go: NavigateFinance;
  changeTransactionType: (type: string) => void;
  save: () => void;
}

export interface DeleteTransactionScreenProps {
  error: string;
  category: string;
  go: NavigateFinance;
  deleteTransaction: () => void;
}
