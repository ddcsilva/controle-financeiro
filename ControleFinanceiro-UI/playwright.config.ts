import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  use: {
    channel: 'chrome',
    viewport: { width: 1440, height: 950 },
    screenshot: 'only-on-failure',
    actionTimeout: 8000,
  },
});
