import { appPaths } from '../../../shared/config/navigation';
import type { SupabaseClient } from '../../../shared/api/supabase';
export function googleSignInOptions(
  location: Pick<Location, 'origin' | 'pathname'>,
) {
  return {
    provider: 'google' as const,
    options: {
      redirectTo: `${location.origin}${location.pathname === appPaths.login ? appPaths.home : location.pathname}`,
      scopes: 'openid email profile',
      queryParams: { prompt: 'select_account' },
    },
  };
}
export async function signInWithGoogle(client: SupabaseClient) {
  const { error } = await client.auth.signInWithOAuth(
    googleSignInOptions(window.location),
  );
  if (error) throw error;
}
export function authCallbackMessage(address: string) {
  const url = new URL(address);
  const query = url.searchParams;
  const hash = new URLSearchParams(url.hash.slice(1));
  const code = query.get('error_code') || hash.get('error_code');
  if (code === 'signup_disabled' || code === 'email_not_allowed')
    return 'Tu correo aún no tiene acceso a My-nance. Pide al administrador que te invite y vuelve a entrar con Google.';
  if (
    ['error', 'error_description', 'error_code'].some(
      (name) => query.has(name) || hash.has(name),
    )
  )
    return 'No se completó el acceso con Google. Puedes volver a intentarlo.';
  if (hash.has('access_token') || hash.has('refresh_token'))
    return 'Continúa con Google para completar el acceso de la invitación.';
  if (query.has('code'))
    return 'El enlace de acceso venció o se abrió en otro navegador. Vuelve a intentar con Google.';
  return '';
}
export function clearAuthCallbackError() {
  const url = new URL(window.location.href);
  const hash = new URLSearchParams(url.hash.slice(1));
  const names = [
    'error',
    'error_code',
    'error_description',
    'access_token',
    'refresh_token',
    'provider_token',
    'provider_refresh_token',
    'expires_in',
    'expires_at',
    'token_type',
    'type',
  ];
  const hashHasError = names.some((name) => hash.has(name));
  for (const name of [...names, 'code']) url.searchParams.delete(name);
  if (hashHasError) {
    for (const name of names) hash.delete(name);
    url.hash = hash.toString();
  }
  window.history.replaceState(window.history.state, '', url.toString());
}
