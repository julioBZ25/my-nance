import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let client: SupabaseClient | undefined;
export function getSupabaseClient() {
  const url = import.meta.env.VITE_SUPABASE_URL;
  const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key || !key.startsWith('sb_publishable_')) {
    throw new Error('Falta configurar Supabase con la URL y su clave pública.');
  }
  if (new URL(url).protocol !== 'https:')
    throw new Error('Supabase requiere HTTPS.');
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
