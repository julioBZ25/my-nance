import { loadEnv } from 'vite';
import { createHash } from 'node:crypto';
import { offlineWorker } from './offline-worker.mjs';
import {
  cp,
  mkdir,
  rename,
  writeFile,
  readdir,
  readFile,
} from 'node:fs/promises';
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
  Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self' ${origin}; img-src 'self' data:; font-src 'self'; manifest-src 'self'; worker-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()
  X-Frame-Options: DENY
/sw.js
  Cache-Control: no-cache
/index.html
  Cache-Control: no-cache
/manifest.webmanifest
  Cache-Control: no-cache
/version.json
  Cache-Control: no-cache
`,
);

const files = ['/index.html', '/manifest.webmanifest'];
async function collect(directory) {
  for (const entry of await readdir(`dist/web${directory}`, {
    withFileTypes: true,
  })) {
    const path = `${directory}/${entry.name}`;
    if (entry.isDirectory()) await collect(path);
    else files.push(path);
  }
}
await collect('/assets');
await collect('/icons');
const hash = createHash('sha256');
for (const file of files.sort()) hash.update(await readFile(`dist/web${file}`));
hash.update(offlineWorker('', files));
await writeFile(
  'dist/web/sw.js',
  offlineWorker(`mynance-static-${hash.digest('hex').slice(0, 16)}`, files),
);
