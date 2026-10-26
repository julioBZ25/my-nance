import { useState } from 'react';
import {
  loadFinance,
  saveFinance,
  type Store,
  type FinanceRepository,
} from '../../../entities/finance';
import type { FeedbackPort } from './ports';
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
      onNotice('No se pudo guardar. Exporta tus movimientos como respaldo.');
    }
  }
  return { data, commit };
}
