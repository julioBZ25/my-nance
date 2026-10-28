import { useState } from 'react';
import {
  StorageChoice,
  readMode,
  writeMode,
  rememberLocalUser,
  forgetLocalUser,
  uploadLocalFinance,
  copyCloudFinance,
  type StorageMode,
} from '../../features/choose-storage';
import { openLocalFinance, type Store } from '../../entities/finance';
import type { SupabaseClient } from '../../shared/api/supabase';
import { LocalWorkspace } from './LocalWorkspace';
import { UserWorkspace } from './cloud/UserWorkspace';
export function StorageWorkspace({
  client,
  userId,
  authenticated,
  online,
  requireAuth,
  exit,
}: {
  client: SupabaseClient;
  userId: string;
  authenticated: boolean;
  online: boolean;
  requireAuth: () => void;
  exit: () => void;
}) {
  const [mode, setMode] = useState<StorageMode | null>(() => readMode(userId));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  function select(mode: StorageMode) {
    writeMode(userId, mode);
    if (mode === 'local') rememberLocalUser(userId);
    else forgetLocalUser();
    setMode(mode);
  }
  async function choose(mode: StorageMode) {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      if (mode === 'local') {
        const local = await openLocalFinance(
          `${new URL(import.meta.env.VITE_SUPABASE_URL).hostname}:${userId}`,
        );
        local.close();
        // La persistencia reduce la limpieza automática; el navegador puede rechazarla.
        void navigator.storage?.persist?.().catch(() => false);
      }
      select(mode);
    } catch {
      setError(
        'No pudimos preparar el guardado. Revisa el almacenamiento del navegador y reintenta.',
      );
    } finally {
      setBusy(false);
    }
  }
  async function activate(data: Store) {
    if (!authenticated) {
      requireAuth();
      return;
    }
    if (!online) throw new Error('Necesitas conexión para cargar tus datos.');
    await uploadLocalFinance(client, userId, data);
    select('cloud');
  }
  async function deactivate(data: Store) {
    await copyCloudFinance(userId, data);
    select('local');
  }
  if (!mode)
    return (
      <StorageChoice
        choose={(mode) => void choose(mode)}
        busy={busy}
        error={error}
      />
    );
  if (mode === 'local')
    return (
      <LocalWorkspace
        userId={userId}
        online={online}
        activate={activate}
        exit={exit}
      />
    );
  if (!authenticated)
    return (
      <main className="auth-panel">
        <p>Conéctate e inicia sesión para abrir tus datos en la nube.</p>
        <button onClick={requireAuth}>Iniciar sesión</button>
      </main>
    );
  return (
    <UserWorkspace
      client={client}
      userId={userId}
      deactivate={deactivate}
      online={online}
    />
  );
}
