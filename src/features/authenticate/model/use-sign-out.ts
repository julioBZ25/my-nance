import { useRef, useState } from 'react';
import type { SupabaseClient } from '../../../shared/api/supabase';
type SignOutOptions = {
  canSignOut?: () => boolean;
  onSignedOut?: () => void;
};
export function useSignOut(
  client: SupabaseClient,
  options: SignOutOptions = {},
) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const running = useRef(false);
  async function submit() {
    if (running.current || options.canSignOut?.() === false) return;
    running.current = true;
    setBusy(true);
    setError('');
    try {
      const result = await client.auth.signOut({ scope: 'local' });
      if (result.error) throw result.error;
      options.onSignedOut?.();
    } catch {
      setError('No se pudo cerrar la sesión. Inténtalo de nuevo.');
    } finally {
      running.current = false;
      setBusy(false);
    }
  }
  return { busy, error, submit };
}
