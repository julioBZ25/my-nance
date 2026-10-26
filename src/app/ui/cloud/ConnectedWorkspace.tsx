import type { SupabaseClient } from '../../../shared/api/supabase';
import { useSignOut } from '../../../features/authenticate';
import {
  useSyncRecovery,
  SyncStatusPanel,
} from '../../../features/sync-finance';
import { UsagePanel } from '../../../features/monitor-usage';
import type { LoadedWorkspace } from '../../model/use-user-workspace';
import FinanceApplication from '../FinanceApplication';
export function ConnectedWorkspace({
  client,
  loaded,
  reload,
}: {
  client: SupabaseClient;
  loaded: LoadedWorkspace;
  reload: () => void;
}) {
  const { sync, services } = loaded;
  const recovery = useSyncRecovery(sync, reload);
  const signOut = useSignOut(client, {
    canSignOut: () => !sync.hasPending(),
    onSignedOut: () => services.drafts.remove(),
  });
  return (
    <div className="cloud-shell">
      <SyncStatusPanel
        recovery={recovery}
        actions={
          <button
            disabled={recovery.hasPending || signOut.busy}
            onClick={() => void signOut.submit()}
          >
            Cerrar sesión
          </button>
        }
      />
      {signOut.error && <p role="alert">{signOut.error}</p>}
      <UsagePanel client={client} refreshKey={sync.getRevision()} />
      <div className="cloud-finance">
        <FinanceApplication services={services} />
      </div>
    </div>
  );
}
