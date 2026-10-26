import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let client: SupabaseClient | undefined;
function getPublicConfiguration() {
  const url = import.meta.env.VITE_SUPABASE_URL;
  const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key || !key.startsWith('sb_publishable_')) {
    throw new Error('Falta configurar Supabase con la URL y su clave pública.');
  }
  if (new URL(url).protocol !== 'https:')
    throw new Error('Supabase requiere HTTPS.');
  return { url, key };
}
export function getSupabaseClient() {
  const { url, key } = getPublicConfiguration();
  client ??= createClient(url, key, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      flowType: 'pkce',
    },
  });
  return client;
}
export type { SupabaseClient, Session } from '@supabase/supabase-js';

export type AuthMethods = { google: boolean; password: boolean };
export async function loadAuthMethods(
  signal: AbortSignal,
): Promise<AuthMethods> {
  const { url, key } = getPublicConfiguration();
  const response = await fetch(`${url}/auth/v1/settings`, {
    headers: { apikey: key },
    signal,
    cache: 'no-store',
  });
  if (!response.ok)
    throw new Error('No se pudieron consultar los métodos de acceso.');
  const data = await response.json();
  if (
    !data.external ||
    typeof data.external.google !== 'boolean' ||
    typeof data.external.email !== 'boolean'
  )
    throw new Error('Configuración de acceso inválida.');
  return { google: data.external.google, password: data.external.email };
}
