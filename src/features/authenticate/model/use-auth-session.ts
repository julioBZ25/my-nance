import { authCallbackMessage, clearAuthCallbackError } from './google-sign-in';
import { useEffect, useState } from 'react';
import type { SupabaseClient, Session } from '../../../shared/api/supabase';
export function useAuthSession(client: SupabaseClient) {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    let revision = 0;
    const initialization = client.auth.initialize();
    const { data } = client.auth.onAuthStateChange((event, next) => {
      const currentRevision = ++revision;
      const apply = () => {
        if (!active || currentRevision !== revision) return;
        if (event === 'INITIAL_SESSION') {
          setError(next ? '' : authCallbackMessage(window.location.href, true));
          clearAuthCallbackError();
        } else if (next || event === 'SIGNED_OUT') setError('');
        setSession(next);
        setReady(true);
      };
      if (event === 'INITIAL_SESSION') void initialization.then(apply);
      else apply();
    });
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, [client]);
  return { session, ready, error };
}
