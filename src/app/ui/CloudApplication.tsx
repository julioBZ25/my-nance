import { useEffect, useState, useSyncExternalStore } from 'react';
import {
  getSupabaseClient,
  type SupabaseClient,
} from '../../shared/api/supabase';
import { LoginForm, useAuthSession } from '../../features/authenticate';
import { createCloudFinanceRepository } from '../../entities/finance';
import { createScopedDraftRepository } from '../../features/configure-budget';
import {
  createSyncWorkspace,
  type SyncWorkspace,
} from '../../features/sync-finance';
import { UsagePanel } from '../../features/monitor-usage';
import type { WorkspaceServices } from '../../pages/finance';
import FinanceApplication from './FinanceApplication';

type LoadedWorkspace = { sync: SyncWorkspace; services: WorkspaceServices };
function downloadBackup(sync: SyncWorkspace) {
  const url = URL.createObjectURL(
    new Blob([sync.exportPending()], { type: 'application/json' }),
  );
  const link = document.createElement('a');
  link.href = url;
  link.download = 'my-nance-pendientes.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function ConnectedWorkspace({
  client,
  loaded,
  reload,
}: {
  client: SupabaseClient;
  loaded: LoadedWorkspace;
  reload: () => void;
}) {
  const { sync, services } = loaded;
  const state = useSyncExternalStore(sync.subscribe, sync.getSnapshot);
  const [error, setError] = useState('');
  const [signingOut, setSigningOut] = useState(false);
  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (sync.hasPending()) {
        event.preventDefault();
        event.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [sync]);
  async function logout() {
    if (sync.hasPending()) return;
    setSigningOut(true);
    setError('');
    try {
      const result = await client.auth.signOut({ scope: 'local' });
      if (result.error) throw result.error;
      services.drafts.remove();
    } catch {
      setError('No se pudo cerrar la sesión. Inténtalo de nuevo.');
    } finally {
      setSigningOut(false);
    }
  }
  function reloadRemote() {
    if (
      sync.hasPending() &&
      !window.confirm(
        'Se descartarán los cambios pendientes de esta pestaña. Exporta tu respaldo antes de continuar. ¿Cargar la versión del servidor?',
      )
    )
      return;
    sync.discardPending();
    reload();
  }
  return (
    <div className="cloud-shell">
      <header className="cloud-toolbar">
        <p role={state.status === 'error' ? 'alert' : 'status'}>
          {state.message}
        </p>
        <button
          disabled={sync.hasPending() || signingOut}
          onClick={() => void logout()}
        >
          Cerrar sesión
        </button>
      </header>
      {state.status === 'error' && (
        <section className="sync-actions">
          {!state.conflict && (
            <button onClick={() => void sync.flush()}>
              Reintentar guardado
            </button>
          )}
          <button onClick={() => downloadBackup(sync)}>
            Exportar pendientes
          </button>
          <button onClick={reloadRemote}>Cargar versión del servidor</button>
          <p>
            El respaldo de pendientes se conserva en esta pestaña. No cierres el
            navegador sin sincronizar o exportar.
          </p>
        </section>
      )}
      {error && <p role="alert">{error}</p>}
      <UsagePanel client={client} refreshKey={sync.getRevision()} />
      <div className="cloud-finance">
        <FinanceApplication services={services} />
      </div>
    </div>
  );
}
function UserWorkspace({
  client,
  userId,
}: {
  client: SupabaseClient;
  userId: string;
}) {
  const [loaded, setLoaded] = useState<LoadedWorkspace | null>(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    let sync: SyncWorkspace | undefined;
    setLoaded(null);
    setError('');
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
        setLoaded({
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
          },
        });
      })
      .catch(() => {
        if (active)
          setError(
            'No pudimos cargar tus datos. No se abrirá una demo ni se reemplazará tu cuenta.',
          );
      });
    return () => {
      active = false;
      sync?.dispose();
    };
  }, [client, userId, attempt]);
  if (error)
    return (
      <main className="auth-panel">
        <h1>No pudimos abrir tu espacio.</h1>
        <p role="alert">{error}</p>
        <button onClick={() => setAttempt(attempt + 1)}>
          Reintentar carga
        </button>
        <button onClick={() => void client.auth.signOut({ scope: 'local' })}>
          Volver al acceso
        </button>
      </main>
    );
  if (!loaded)
    return (
      <main className="auth-panel" role="status">
        Cargando tus datos…
      </main>
    );
  return (
    <ConnectedWorkspace
      loaded={loaded}
      client={client}
      reload={() => setAttempt(attempt + 1)}
    />
  );
}
function AuthenticatedApplication({ client }: { client: SupabaseClient }) {
  const { session, ready, error } = useAuthSession(client);
  if (!ready)
    return (
      <main className="auth-panel" role="status">
        Comprobando sesión…
      </main>
    );
  if (!session)
    return (
      <>
        <LoginForm client={client} authError={error} />
      </>
    );
  return (
    <UserWorkspace
      key={session.user.id}
      userId={session.user.id}
      client={client}
    />
  );
}
export function CloudApplication() {
  try {
    return <AuthenticatedApplication client={getSupabaseClient()} />;
  } catch {
    return (
      <main className="auth-panel">
        <h1>Falta configurar este ambiente.</h1>
        <p>
          Configura la URL y la clave pública de Supabase para habilitar el
          acceso. No se guardarán datos personales en modo local.
        </p>
      </main>
    );
  }
}
