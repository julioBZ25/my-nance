import { useState } from 'react';
import {
  StoragePanel,
  forgetLocalUser,
} from '../../../features/choose-storage';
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
  email,
}: {
  client: SupabaseClient;
  loaded: LoadedWorkspace;
  reload: () => void;
  deactivate: () => Promise<void>;
  online: boolean;
  email?: string;
}) {
  const { sync, services } = loaded;
  const [switching, setSwitching] = useState(false);
  const [modeError, setModeError] = useState('');
  async function switchToLocal() {
    if (sync.hasPending() || switching) return;
    setSwitching(true);
    setModeError('');
    try {
      await deactivate();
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
      {recovery.state.status !== 'saved' && (
        <SyncStatusPanel recovery={recovery} />
      )}
      <div className="cloud-finance" inert={switching}>
        <FinanceApplication
          services={{
            ...services,
            accountPanel: (
              <>
                {email && <p className="account-email">{email}</p>}
                <button
                  className="secondary account-signout"
                  disabled={recovery.hasPending || signOut.busy || switching}
                  onClick={() => void signOut.submit()}
                >
                  Cerrar sesión
                </button>
                <p className="hint">
                  Tus registros permanecerán guardados en tu cuenta.
                </p>
                {signOut.error && <p role="alert">{signOut.error}</p>}
              </>
            ),
            storagePanel: (
              <>
                {' '}
                <StoragePanel
                  cloud
                  online={online}
                  disabled={switching || recovery.hasPending}
                  change={() => void switchToLocal()}
                  error={modeError}
                />
                <UsagePanel client={client} refreshKey={sync.getRevision()} />
              </>
            ),
          }}
        />
      </div>
    </div>
  );
}
