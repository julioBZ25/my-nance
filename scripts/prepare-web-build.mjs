import { loadEnv } from 'vite';
import { cp, mkdir, rename, writeFile } from 'node:fs/promises';
await mkdir('dist/web/assets/fonts', { recursive: true });
await cp('public/assets/fonts', 'dist/web/assets/fonts', { recursive: true });
await rename('dist/web/web.html', 'dist/web/index.html');

const env = loadEnv('production', process.cwd(), 'VITE_');
const origin =
  env.VITE_SUPABASE_URL &&
  /^https:\/\/[a-z-]+\.supabase\.co$/.test(env.VITE_SUPABASE_URL)
    ? env.VITE_SUPABASE_URL
    : '';
await writeFile(
  'dist/web/_headers',
  `/*
  Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self' ${origin}; img-src 'self' data:; font-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()
  X-Frame-Options: DENY
`,
);
