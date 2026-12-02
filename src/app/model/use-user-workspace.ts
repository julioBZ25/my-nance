import { useCallback, useEffect, useState } from 'react';
import type { SupabaseClient } from '../../shared/api/supabase';
import { createCloudFinanceRepository } from '../../entities/finance';
import { createScopedDraftRepository } from '../../features/configure-budget';
import {
  createSyncWorkspace,
  type SyncWorkspace,
} from '../../features/sync-finance';
import type { WorkspaceServices } from '../../widgets/finance-workspace';
import { financeRouting } from './router';
export type LoadedWorkspace = {
  sync: SyncWorkspace;
  services: WorkspaceServices;
};
type WorkspaceLoadState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; workspace: LoadedWorkspace };
export function useUserWorkspace(client: SupabaseClient, userId: string) {
  const [state, setState] = useState<WorkspaceLoadState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    let sync: SyncWorkspace | undefined;
    // oxlint-disable-next-line react/set-state-in-effect
    setState({ status: 'loading' });
    const remote = createCloudFinanceRepository(client, userId);
    void remote
      .load()
      .then((snapshot) => {
        if (!active) return;
        const namespace = `mynance:${new URL(import.meta.env.VITE_SUPABASE_URL).hostname}:${userId}`;
        sync = createSyncWorkspace(
          snapshot,
          remote,
          sessionStorage,
          `${namespace}:outbox`,
        );
        const data = sync.repository.load();
        setState({
          status: 'ready',
          workspace: {
            sync,
            services: {
              repository: sync.repository,
              drafts: createScopedDraftRepository(
                `${namespace}:draft`,
                sessionStorage,
              ),
              configured: Object.keys(data.months).length > 0,
              initialMonth: new Date().toLocaleDateString('en-CA').slice(0, 7),
              cloud: true,
              routing: financeRouting,
            },
          },
        });
      })
      .catch(() => {
        if (active)
          setState({
            status: 'error',
            message:
              'No pudimos cargar tus datos. No se abrirá una demo ni se reemplazará tu cuenta.',
          });
      });
    return () => {
      active = false;
      sync?.dispose();
    };
  }, [client, userId, attempt]);
  const reload = useCallback(() => setAttempt((value) => value + 1), []);
  return { state, reload };
}
