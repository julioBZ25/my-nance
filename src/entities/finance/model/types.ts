export type Cat = {
  id: string;
  name: string;
  budget: number;
  kind: 'fixed' | 'variable' | 'saving';
  icon: number;
};
export type Tx = {
  kind?: 'expense' | 'income' | 'saving' | 'withdrawal';
  id: string;
  date: string;
  category: string;
  description: string;
  amount: number;
};
export type Month = {
  income: number;
  cats: Cat[];
  mode?: 'salary' | 'balance';
  openingBalance?: number;
  balanceDate?: string;
  coveredTxIds?: string[];
};
export type Store = {
  months: Record<string, Month>;
  tx: Tx[];
  personal?: boolean;
};

export type FinanceRepository = {
  load: () => Store;
  save: (data: Store) => void | Promise<void>;
};
