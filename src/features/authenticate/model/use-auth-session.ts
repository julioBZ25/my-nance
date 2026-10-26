import { authCallbackMessage, clearAuthCallbackError } from './google-sign-in';
import { useEffect, useState } from 'react';
import type { SupabaseClient, Session } from '../../../shared/api/supabase';
export function useAuthSession(client: SupabaseClient) {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    const { data } = client.auth.onAuthStateChange((event, next) => {
      if (event === 'INITIAL_SESSION' && !next) {
        const message = authCallbackMessage(window.location.href);
        if (message) {
          setError(message);
          clearAuthCallbackError();
        }
      } else if (next || event === 'SIGNED_OUT') setError('');
      setSession(next);
      setReady(true);
    });
    return () => data.subscription.unsubscribe();
  }, [client]);
  return { session, ready, error };
}
