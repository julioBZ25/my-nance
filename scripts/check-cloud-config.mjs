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
