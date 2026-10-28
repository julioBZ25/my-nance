import { useRef, useState } from 'react';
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
  const running = useRef(false);
  async function commit(next: Store) {
    if (running.current) return false;
    running.current = true;
    try {
      await repository.save(next);
      setData(next);
      onNotice('');
      return true;
    } catch (error) {
      onNotice(
        error instanceof Error
          ? error.message
          : 'No se pudo guardar. Reintenta sin cerrar esta pestaña.',
      );
      return false;
    } finally {
      running.current = false;
    }
  }
  return { data, commit };
}
