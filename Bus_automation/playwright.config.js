
const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests',
  testMatch: '**/TestScripts/**/*.spec.js',

  timeout: 90000,

  expect: {
    timeout: 15000,
  },

  fullyParallel: false,

  workers: process.env.CI ? 1 : 3,

  retries: 0,

  reporter: [['html', { open: 'never' }], ['list']],

  use: {
    baseURL: 'https://www.ixigo.com',
    viewport: { width: 1280, height: 720 },
    headless: false,
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'on-first-retry',
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
  ],
});
