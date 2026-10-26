import { appPaths } from '../../shared/config/navigation';
import { useEffect, useSyncExternalStore } from 'react';
import type { SupabaseClient } from '../../shared/api/supabase';
import { useAuthSession } from '../../features/authenticate';
import {
  currentPath,
  subscribeRoute,
  navigate,
  isPrivateRoute,
  isLoginRoute,
  rememberDestination,
  consumeDestination,
} from './router';
export function useAuthRoute(client: SupabaseClient) {
  const { session, ready, error } = useAuthSession(client);
  const path = useSyncExternalStore(subscribeRoute, currentPath);
  useEffect(() => {
    if (!ready) return;
    if (!session && isPrivateRoute(path)) {
      rememberDestination(path);
      navigate(appPaths.login, true);
    } else if (
      session &&
      (isLoginRoute(path) || path === appPaths.home || path === '/web.html')
    ) {
      navigate(consumeDestination(), true);
    } else if (!session && path === '/web.html') {
      navigate(appPaths.login, true);
    }
  }, [ready, session, path]);
  return { session, ready, error, path };
}
