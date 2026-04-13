import { defineConfig, devices } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const currentDir = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 120_000,
  workers: 1,
  retries: 0,
  use: {
    baseURL: 'http://127.0.0.1:3100',
    trace: 'retain-on-failure'
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] }
    },
    {
      name: 'ipad-webkit',
      use: { ...devices['iPad Pro 11'], browserName: 'webkit' }
    }
  ],
  webServer: {
    command: 'corepack pnpm exec next dev -p 3100',
    port: 3100,
    reuseExistingServer: false,
    timeout: 180_000,
    cwd: currentDir,
    env: {
      NEXT_PUBLIC_API_BASE_URL: 'http://127.0.0.1:8787',
      NEXT_PUBLIC_DISABLE_SW: 'true'
    }
  }
});
