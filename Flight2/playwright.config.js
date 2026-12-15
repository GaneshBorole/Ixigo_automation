// @ts-check
import { defineConfig, devices } from '@playwright/test';
import configReaderPkg from './utils/ConfigReader.js';

const { ConfigReader } = configReaderPkg;
const config = ConfigReader.getConfig();

/**
 * @see https://playwright.dev/docs/test-configuration
 */
export default defineConfig({
  testDir: './tests',
  testIgnore: [
    '**/BaseLibrary/**',
    '**/PageObject/**',
    '**/PageAction/**',
    '**/PageObjects/**',
    '**/PageActions/**',
    '**/TestData/**',
    '**/BDD/**',
    '**/utils/**',
    '**/reports/**',
    '**/Manual/**',
  ],
  /* Enable parallel execution across tests using configured thread/worker count */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* Parallel worker count from config.properties / PARALLEL env var */
  workers: config.parallel,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: [
    ['list'],
    ['html'],
    ['./utils/ScreenshotReporter.js'],
  ],
  /* Shared settings for all the projects below. */
  use: {
    baseURL: config.baseUrl,
    screenshot: config.screenshots ? 'on' : 'off',
    video: config.video ? 'on' : 'off',
    trace: 'on-first-retry',
    navigationTimeout: config.navigationTimeout,

    /* Run headed locally or headless via config.properties / HEADLESS / CI */
    headless: config.headless,
    launchOptions: {
      slowMo: config.slowMo,
    },
  },

  /* Configure cross-browser projects */
  projects: [
    {
      name: process.env.CI ? 'chromium' : 'Google Chrome',
      use: {
        ...devices['Desktop Chrome'],
        ...(process.env.CI ? {} : { channel: 'chrome' }),
      },
    },
    ...(process.env.CI
      ? []
      : [
          {
            name: 'Microsoft Edge',
            use: { ...devices['Desktop Edge'], channel: 'msedge' },
          },
        ]),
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
