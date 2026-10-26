import { useEffect, useState, type FormEvent } from 'react';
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
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [methods, setMethods] = useState<AuthMethods | null>(null);
  const [methodsError, setMethodsError] = useState('');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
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
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const result = await client.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (result.error)
        setError(
          'No pudimos ingresar. Comprueba tus datos o espera unos minutos si realizaste varios intentos.',
        );
      else setPassword('');
    } catch {
      setError('No hay conexión con el servicio. Inténtalo de nuevo.');
    } finally {
      setBusy(false);
    }
  }

  const passwordForm = (
    <form onSubmit={submit}>
      <label>
        Correo
        <input
          autoComplete="username"
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </label>
      <label>
        Contraseña
        <input
          autoComplete="current-password"
          type="password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
      </label>
      <button className="primary" disabled={busy}>
        {busy ? 'Ingresando…' : 'Ingresar'}
      </button>
    </form>
  );
  return (
    <main className="auth-panel">
      <h1>Tu dinero, a tu manera.</h1>
      <p>Ingresa a tu espacio de My-nance.</p>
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
      {methods?.password &&
        (methods.google ? (
          <details className="password-access">
            <summary>Usar correo y contraseña</summary>
            {passwordForm}
          </details>
        ) : (
          passwordForm
        ))}
      {methods && !methods.google && !methods.password && (
        <p role="alert">
          El acceso no está disponible en este momento. Contacta al
          administrador.
        </p>
      )}
      <p className="hint">
        Acceso solo para personas invitadas. Cada cuenta mantiene sus datos
        separados. Ambiente de desarrollo: usa datos de prueba.
      </p>
    </main>
  );
}
