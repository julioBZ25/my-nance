import { cp, mkdir, rename } from 'node:fs/promises';
await mkdir('dist/web/assets/fonts', { recursive: true });
await cp('public/assets/fonts', 'dist/web/assets/fonts', { recursive: true });
await rename('dist/web/web.html', 'dist/web/index.html');
