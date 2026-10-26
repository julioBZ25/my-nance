import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './tests/cloud',
  testMatch: 'browser.ts',
  timeout: 30000,
  use: {
    baseURL: 'http://127.0.0.1:4181',
    trace: 'retain-on-failure',
    viewport: { width: 390, height: 844 },
  },
  webServer: {
    command:
      'pnpm exec vite --config vite.web.config.ts --port 4181 --host 127.0.0.1',
    url: 'http://127.0.0.1:4181/web.html',
    reuseExistingServer: false,
    env: {
      VITE_SUPABASE_URL: 'https://mynance-test.supabase.co',
      VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_test',
    },
  },
});
