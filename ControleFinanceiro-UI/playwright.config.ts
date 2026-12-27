import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  workers: 1,
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 950 } } },
    {
      name: 'celular',
      timeout: 100_000,
      use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
    },
  ],
  use: {
    channel: 'chrome',
    screenshot: 'only-on-failure',
    actionTimeout: 8000,
  },
});
