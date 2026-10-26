import type { Cat, Tx } from '../../../entities/finance';
export interface MovementsPageProps {
  filter: string;
  cats: Cat[];
  tx: Tx[];
  setFilter: (value: string) => void;
  begin: (category?: string, transaction?: Tx) => void;
  exportCSV: () => void;
}
