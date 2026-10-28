import { appPaths } from '../../../shared/config/navigation';
import { lazy, type ReactNode } from 'react';
import { AsyncView } from '../../../shared/ui/async-view';
import type { SupabaseClient } from '../../../shared/api/supabase';
const LoginPage = lazy(() =>
  import('../../../pages/login').then((module) => ({
    default: module.LoginPage,
  })),
);
import { useAuthRoute } from '../../model/use-auth-route';
import { isPrivateRoute, isLoginRoute, navigate } from '../../model/router';
export function AuthGate({
  client,
  children,
}: {
  client: SupabaseClient;
  children: (userId: string, email?: string) => ReactNode;
}) {
  const { session, ready, error, path } = useAuthRoute(client);
  if (!ready)
    return (
      <main className="auth-panel" role="status">
        Comprobando sesión…
      </main>
    );
  if (!isPrivateRoute(path) && !isLoginRoute(path) && path !== '/web.html')
    return (
      <main className="auth-panel">
        <h1>Esta página no existe.</h1>
        <button
          onClick={() =>
            navigate(session ? appPaths.home : appPaths.login, true)
          }
        >
          Volver al inicio
        </button>
      </main>
    );
  if (!session)
    return (
      <AsyncView>
        <LoginPage client={client} error={error} />
      </AsyncView>
    );
  return children(session.user.id, session.user.email);
}
