import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { dirname, resolve } from 'node:path';

export default defineConfig({
  publicDir: resolve('public/web'),
  plugins: [
    {
      name: 'native-controls',
      configureServer(server) {
        server.middlewares.use((request, _response, next) => {
          const url = new URL(request.url || '/', 'http://localhost');
          if (
            request.headers.accept?.includes('text/html') &&
            !url.pathname.includes('.')
          )
            request.url = `/web.html${url.search}`;
          next();
        });
      },
      enforce: 'pre',
      resolveId(id, importer) {
        if (importer && id.startsWith('.')) {
          const target = resolve(dirname(importer), id);
          if (
            [
              resolve('src/shared/ui/mobile'),
              resolve('src/shared/ui/mobile/index.ts'),
            ].includes(target)
          ) {
            return resolve('src/shared/ui/native/index.tsx');
          }
        }
      },
    },
    react(),
  ],
  build: { outDir: 'dist/web', rollupOptions: { input: resolve('web.html') } },
});
