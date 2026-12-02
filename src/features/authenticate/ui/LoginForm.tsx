import { useEffect, useState } from 'react';
import {
  loadAuthMethods,
  type AuthMethods,
  type SupabaseClient,
} from '../../../shared/api/supabase';
import { signInWithGoogle } from '../model/google-sign-in';
export function LoginForm({
  client,
  authError = '',
}: {
  client: SupabaseClient;
  authError?: string;
}) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [methods, setMethods] = useState<AuthMethods | null>(null);
  const [methodsError, setMethodsError] = useState('');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    // oxlint-disable-next-line react/set-state-in-effect
    setMethodsError('');
    setMethods(null);
    void loadAuthMethods(controller.signal)
      .then((value) => {
        if (active) setMethods(value);
      })
      .catch(() => {
        if (active)
          setMethodsError(
            'No pudimos consultar las formas de acceso. Inténtalo de nuevo.',
          );
      })
      .finally(() => clearTimeout(timeout));
    return () => {
      active = false;
      clearTimeout(timeout);
      controller.abort();
    };
  }, [attempt]);
  async function google() {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      await signInWithGoogle(client);
    } catch {
      setError('No pudimos abrir el acceso con Google. Vuelve a intentarlo.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="auth-panel">
      <h1>Tu dinero, a tu manera.</h1>
      <p>Inicia sesión con Google y elige dónde guardar tus registros.</p>
      {(error || (!busy && authError)) && (
        <p role="alert">{error || authError}</p>
      )}
      {!methods && !methodsError && <p role="status">Preparando el acceso…</p>}
      {methodsError && (
        <div>
          <p role="alert">{methodsError}</p>
          <button onClick={() => setAttempt(attempt + 1)}>
            Volver a comprobar
          </button>
        </div>
      )}
      {methods?.google && (
        <button
          className="google-sign-in"
          disabled={busy}
          onClick={() => void google()}
        >
          {busy ? 'Abriendo Google…' : 'Continuar con Google'}
        </button>
      )}
      {methods?.google && (
        <p className="hint">
          Usa el correo con el que te invitaron. No necesitas crear otra
          contraseña.
        </p>
      )}
      {methods && !methods.google && (
        <p role="alert">
          El acceso con Google no está disponible. Inténtalo más tarde.
        </p>
      )}
      <p className="hint">
        Acceso solo para personas invitadas. Cada cuenta mantiene sus datos
        separados. Ambiente de desarrollo: usa datos de prueba.
      </p>
    </main>
  );
}
