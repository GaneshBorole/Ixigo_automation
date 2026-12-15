// playwright.config.js
const { defineConfig, devices } = require('@playwright/test');
const { BASE_URL, DEFAULT_VIEWPORT, getPlaywrightProjects } = require('./utils/browserConfig');

module.exports = defineConfig({
  testDir: './tests/TestScripts',
  testMatch: '**/*.js',
  timeout: 60_000,
  expect: {
    timeout: 10_000,
  },
  fullyParallel: false,
  retries: 1,
  reporter: [
    ['html', { open: 'never' }],
    ['list'],
    ['./tests/BaseLibrary/MediaReporter.js'],
  ],
  use: {
    baseURL: BASE_URL,
    headless: false,
    viewport: DEFAULT_VIEWPORT,
    actionTimeout: 10_000,
    screenshot: 'on',
    video: { mode: 'on', size: DEFAULT_VIEWPORT },
    trace: 'retain-on-failure',
  },
  projects: getPlaywrightProjects(devices),
});
