import type { SupabaseClient } from '../../../shared/api/supabase';
import { useSignOut } from '../../../features/authenticate';
import { useUserWorkspace } from '../../model/use-user-workspace';
import { ConnectedWorkspace } from './ConnectedWorkspace';
export function UserWorkspace({
  client,
  userId,
  deactivate,
  online,
}: {
  client: SupabaseClient;
  userId: string;
  deactivate: (
    data: import('../../../entities/finance').Store,
  ) => Promise<void>;
  online: boolean;
}) {
  const { state, reload } = useUserWorkspace(client, userId);
  const signOut = useSignOut(client);
  if (state.status === 'error')
    return (
      <main className="auth-panel">
        <h1>No pudimos abrir tu espacio.</h1>
        <p role="alert">{state.message}</p>
        <button onClick={reload}>Reintentar carga</button>
        <button disabled={signOut.busy} onClick={() => void signOut.submit()}>
          Volver al acceso
        </button>
        {signOut.error && <p role="alert">{signOut.error}</p>}
      </main>
    );
  if (state.status === 'loading')
    return (
      <main className="auth-panel" role="status">
        Cargando tus datos…
      </main>
    );
  return (
    <ConnectedWorkspace
      deactivate={deactivate}
      online={online}
      loaded={state.workspace}
      client={client}
      reload={reload}
    />
  );
}
