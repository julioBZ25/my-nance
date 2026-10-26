import { loadEnv } from 'vite';
const env = loadEnv('production', process.cwd(), 'VITE_');
const url = env.VITE_SUPABASE_URL;
const key = env.VITE_SUPABASE_PUBLISHABLE_KEY;
if (
  url !== 'https://lupblpcwfqwbkptgxmxq.supabase.co' ||
  !key?.startsWith('sb_publishable_')
)
  throw new Error('Dev requiere su proyecto Supabase y una clave publishable.');
console.log('Dev cloud configuration: valid.');
if (process.argv.includes('--live')) {
  const headers = { apikey: key, 'Content-Type': 'application/json' };
  const settings = await fetch(`${url}/auth/v1/settings`, { headers });
  if (!settings.ok) throw new Error('No se pudo consultar Auth.');
  const data = await settings.json();
  if (data.disable_signup !== true)
    throw new Error('El registro público de dev debe estar cerrado.');
  for (const [path, options] of [
    ['/rest/v1/finance_workspaces?select=state', {}],
    [
      '/rest/v1/rpc/save_finance_workspace',
      {
        method: 'POST',
        body: JSON.stringify({
          expected_revision: 0,
          new_state: { months: {}, tx: [] },
        }),
      },
    ],
    ['/rest/v1/rpc/get_finance_usage', { method: 'POST', body: '{}' }],
  ]) {
    const result = await fetch(`${url}${path}`, { ...options, headers });
    if (![401, 403].includes(result.status))
      throw new Error('El endpoint debe rechazar acceso anónimo.');
  }
  console.log(
    'Live Auth settings and anonymous read/write/usage denial: verified.',
  );
}
