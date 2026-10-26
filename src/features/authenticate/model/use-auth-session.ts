import { useEffect, useState } from 'react';
import type { SupabaseClient, Session } from '../../../shared/api/supabase';
export function useAuthSession(client: SupabaseClient) {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const { data } = client.auth.onAuthStateChange((_event, next) => {
      setSession(next);
      setReady(true);
    });
    return () => data.subscription.unsubscribe();
  }, [client]);
  return { session, ready };
}
