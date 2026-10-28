import { useState } from 'react';
import {
  StoragePanel,
  forgetLocalUser,
} from '../../../features/choose-storage';
import type { Store } from '../../../entities/finance';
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
  deactivate,
  online,
}: {
  client: SupabaseClient;
  loaded: LoadedWorkspace;
  reload: () => void;
  deactivate: (data: Store) => Promise<void>;
  online: boolean;
}) {
  const { sync, services } = loaded;
  const [switching, setSwitching] = useState(false);
  const [modeError, setModeError] = useState('');
  async function switchToLocal() {
    if (sync.hasPending() || switching) return;
    setSwitching(true);
    setModeError('');
    try {
      await deactivate(sync.repository.load());
    } catch {
      setModeError('No pudimos guardar la copia local. Continuas en la nube.');
    } finally {
      setSwitching(false);
    }
  }
  const recovery = useSyncRecovery(sync, reload);
  const signOut = useSignOut(client, {
    canSignOut: () => !sync.hasPending() && !switching,
    onSignedOut: () => {
      services.drafts.remove();
      forgetLocalUser();
    },
  });
  return (
    <div className="cloud-shell">
      <SyncStatusPanel
        recovery={recovery}
        actions={
          <button
            disabled={recovery.hasPending || signOut.busy || switching}
            onClick={() => void signOut.submit()}
          >
            Cerrar sesión
          </button>
        }
      />
      {signOut.error && <p role="alert">{signOut.error}</p>}
      <UsagePanel client={client} refreshKey={sync.getRevision()} />
      <div className="cloud-finance" inert={switching}>
        <FinanceApplication
          services={{
            ...services,
            storagePanel: (
              <StoragePanel
                cloud
                online={online}
                disabled={switching || recovery.hasPending}
                change={() => void switchToLocal()}
                error={modeError}
              />
            ),
          }}
        />
      </div>
    </div>
  );
}
