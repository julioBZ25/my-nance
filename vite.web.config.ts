import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { dirname, resolve } from 'node:path';
import { readBuildInfo } from './scripts/build-info.mjs';

const buildInfo = readBuildInfo();

export default defineConfig({
  define: {
    'import.meta.env.VITE_APP_VERSION': JSON.stringify(buildInfo.version),
    'import.meta.env.VITE_APP_COMMIT': JSON.stringify(buildInfo.commit),
    'import.meta.env.VITE_APP_BRANCH': JSON.stringify(buildInfo.branch),
    'import.meta.env.VITE_APP_BUILT_AT': JSON.stringify(buildInfo.builtAt),
  },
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
    {
      name: 'version-file',
      apply: 'build',
      generateBundle() {
        this.emitFile({
          type: 'asset',
          fileName: 'version.json',
          source: JSON.stringify(buildInfo, null, 2) + '\n',
        });
      },
    },
  ],
  build: { outDir: 'dist/web', rollupOptions: { input: resolve('web.html') } },
});
