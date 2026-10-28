import { useEffect, useState } from 'react';
import {
  StorageChoice,
  ReplacementRequired,
  ReplacementNotice,
  readMode,
  writeMode,
  rememberLocalUser,
  forgetLocalUser,
  uploadLocalFinance,
  copyCloudFinance,
  rememberDisplayEmail,
  readDisplayEmail,
  type StorageMode,
} from '../../features/choose-storage';
import { createScopedDraftRepository } from '../../features/configure-budget';
import { type Store } from '../../entities/finance';
import type { SupabaseClient } from '../../shared/api/supabase';
import { LocalWorkspace } from './LocalWorkspace';
import { UserWorkspace } from './cloud/UserWorkspace';
export function StorageWorkspace({
  client,
  userId,
  authenticated,
  email,
  online,
  requireAuth,
  exit,
}: {
  client: SupabaseClient;
  userId: string;
  authenticated: boolean;
  email?: string;
  online: boolean;
  requireAuth: () => void;
  exit: () => void;
}) {
  const [mode, setMode] = useState<StorageMode | null>(() => readMode(userId));
  useEffect(() => {
    if (email) rememberDisplayEmail(userId, email);
  }, [userId, email]);
  const displayEmail = email || readDisplayEmail(userId);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [replacement, setReplacement] = useState<ReplacementRequired | null>(
    null,
  );
  function clearDraft(mode: StorageMode) {
    const namespace = `mynance:${new URL(import.meta.env.VITE_SUPABASE_URL).hostname}:${userId}`;
    createScopedDraftRepository(
      `${namespace}:${mode === 'local' ? 'local-draft' : 'draft'}`,
      mode === 'local' ? localStorage : sessionStorage,
    ).remove();
  }
  function select(mode: StorageMode) {
    writeMode(userId, mode);
    if (mode === 'local') rememberLocalUser(userId);
    else forgetLocalUser();
    setMode(mode);
  }
  async function choose(mode: StorageMode, approvedRevision?: number) {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      if (mode === 'local') {
        if (!online)
          throw new Error(
            'Necesitas conexión para descargar la última copia de tu cuenta.',
          );
        await copyCloudFinance(client, userId, approvedRevision);
        clearDraft('local');
        // La persistencia reduce la limpieza automática; el navegador puede rechazarla.
        void navigator.storage?.persist?.().catch(() => false);
      }
      select(mode);
    } catch (reason) {
      if (reason instanceof ReplacementRequired) {
        setReplacement(reason);
        return;
      }
      setError(
        'No pudimos preparar el guardado. Revisa la conexión y el almacenamiento del navegador. No se cambió el modo.',
      );
    } finally {
      setBusy(false);
    }
  }
  async function activate(data: Store, approvedRevision?: number) {
    if (!authenticated) {
      requireAuth();
      return;
    }
    if (!online) throw new Error('Necesitas conexión para cargar tus datos.');
    await uploadLocalFinance(client, userId, data, approvedRevision);
    clearDraft('cloud');
    select('cloud');
  }
  async function deactivate() {
    if (!online)
      throw new Error(
        'Necesitas conexión para obtener la última copia de la nube.',
      );
    await copyCloudFinance(client, userId, undefined, true);
    clearDraft('local');
    select('local');
  }
  if (!mode)
    return (
      <>
        <StorageChoice
          choose={(mode) => void choose(mode)}
          busy={busy || !!replacement}
          error={error}
        />
        {replacement && (
          <div className="auth-panel">
            <ReplacementNotice
              destination="local"
              busy={busy}
              approve={() => {
                const revision = replacement.revision;
                setReplacement(null);
                void choose('local', revision);
              }}
              cancel={() => setReplacement(null)}
            />
          </div>
        )}
      </>
    );
  if (mode === 'local')
    return (
      <LocalWorkspace
        userId={userId}
        email={displayEmail}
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
      email={displayEmail}
      userId={userId}
      deactivate={deactivate}
      online={online}
    />
  );
}
