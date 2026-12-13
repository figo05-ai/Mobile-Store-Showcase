import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './src/tests/e2e',
  timeout: 45000,
  fullyParallel: false,
  retries: 0,
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:3088',
    trace: 'off',
    screenshot: 'on',
    video: 'off',
  },
  projects: [
    {
      name: 'Desktop 1440x900',
      use: {
        viewport: { width: 1440, height: 900 },
      },
    },
    {
      name: 'Mobile 390x844',
      use: {
        viewport: { width: 390, height: 844 },
      },
    },
  ],
  webServer: {
    command: 'npx serve out -l 3088',
    url: 'http://127.0.0.1:3088',
    reuseExistingServer: false,
    timeout: 30000,
  },
});
