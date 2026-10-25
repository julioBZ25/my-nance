import { useState } from 'react';
import {
  loadFinance,
  saveFinance,
  type Store,
} from '../../../entities/finance';
import type { FeedbackPort } from './ports';
export type FinanceRepository = {
  load: () => Store;
  save: (data: Store) => void;
};
const localRepository: FinanceRepository = {
  load: loadFinance,
  save: saveFinance,
};
export function useFinanceStore(
  onNotice: FeedbackPort['setNotice'],
  repository: FinanceRepository = localRepository,
) {
  const [data, setData] = useState<Store>(repository.load);
  function commit(next: Store) {
    setData(next);
    try {
      repository.save(next);
      onNotice('');
    } catch {
      onNotice(
        'No se pudo guardar en este navegador. Exporta tus movimientos.',
      );
    }
  }
  return { data, commit };
}
