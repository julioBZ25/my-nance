import { useState, type FormEvent } from 'react';
import type { SupabaseClient } from '../../../shared/api/supabase';
export function LoginForm({ client }: { client: SupabaseClient }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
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
  return (
    <main className="auth-panel">
      <h1>Tu dinero, a tu manera.</h1>
      <p>Ingresa a tu espacio de My-nance.</p>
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
        {error && <p role="alert">{error}</p>}
        <button className="primary" disabled={busy}>
          {busy ? 'Ingresando…' : 'Ingresar'}
        </button>
      </form>
      <p className="hint">
        Ambiente de desarrollo. Solicita tu acceso al administrador. No uses
        datos financieros reales para probar.
      </p>
    </main>
  );
}
