import { useEffect, useMemo, useState } from 'react';
import {
  openLocalFinance,
  type FinanceRepository,
} from '../../entities/finance';
import { createScopedDraftRepository } from '../../features/configure-budget';
import type { WorkspaceServices } from '../../widgets/finance-workspace';
import { financeRouting } from './router';
import { todayDate } from '../../shared/lib';
export function useLocalWorkspace(userId: string) {
  const [repository, setRepository] = useState<FinanceRepository>();
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const namespace = `${new URL(import.meta.env.VITE_SUPABASE_URL).hostname}:${userId}`;
  useEffect(() => {
    let active = true;
    let close: (() => void) | undefined;
    // oxlint-disable-next-line react/set-state-in-effect
    setRepository(undefined);
    setError('');
    void openLocalFinance(namespace)
      .then((local) => {
        if (!active) {
          local.close();
          return;
        }
        close = local.close;
        setRepository({
          load: local.repository.load,
          async save(data) {
            setSaving(true);
            try {
              await local.repository.save(data);
            } finally {
              setSaving(false);
            }
          },
        });
      })
      .catch((reason) => {
        if (active)
          setError(
            reason instanceof Error
              ? reason.message
              : 'No pudimos abrir el almacenamiento local. Revisa los permisos del navegador.',
          );
      });
    return () => {
      active = false;
      close?.();
    };
  }, [namespace, attempt]);
  useEffect(() => {
    if (!saving) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [saving]);
  const services = useMemo<WorkspaceServices | undefined>(
    () =>
      repository
        ? {
            repository,
            drafts: createScopedDraftRepository(
              `mynance:${namespace}:local-draft`,
              localStorage,
            ),
            configured: Object.keys(repository.load().months).length > 0,
            initialMonth: todayDate().slice(0, 7),
            cloud: false,
            routing: financeRouting,
          }
        : undefined,
    [repository, namespace],
  );
  return { services, error, saving, retry: () => setAttempt((n) => n + 1) };
}
