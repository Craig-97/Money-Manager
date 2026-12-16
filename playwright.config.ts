import { defineConfig, devices } from '@playwright/test';

// The built app, served by `vite preview` against a real API: see e2e/globalSetup.ts
export const APP_URL = 'http://localhost:4173';

export default defineConfig({
  testDir: 'e2e',
  testMatch: '**/*.e2e.ts',
  globalSetup: './e2e/globalSetup.ts',
  // One flow that builds on its own data, run alone: nothing here shares a database with a parallel test
  workers: 1,
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: 0,
  timeout: 120_000,
  expect: { timeout: 10_000 },
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: APP_URL,
    actionTimeout: 10_000,
    // The app works in UK days
    timezoneId: 'Europe/London',
    locale: 'en-GB',
    // Finished states straight away, so nothing is asserted mid-animation
    reducedMotion: 'reduce',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure'
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }]
});
