import { getSupabaseClient } from '../../shared/api/supabase';
import { AuthGate } from './cloud/AuthGate';
import { lazy } from 'react';
import { AsyncView } from '../../shared/ui/async-view';
const UserWorkspace = lazy(() =>
  import('./cloud/UserWorkspace').then((module) => ({
    default: module.UserWorkspace,
  })),
);
export function CloudApplication() {
  try {
    const client = getSupabaseClient();
    return (
      <AuthGate client={client}>
        {(userId) => (
          <AsyncView key={userId}>
            <UserWorkspace client={client} userId={userId} />
          </AsyncView>
        )}
      </AuthGate>
    );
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
