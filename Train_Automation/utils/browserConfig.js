// utils/browserConfig.js
const os = require('os');
const path = require('path');

const BASE_URL = 'https://www.ixigo.com';
const DEFAULT_VIEWPORT = { width: 1440, height: 900 };
const SUPPORTED_BROWSERS = ['chromium', 'firefox', 'webkit'];
const TRAIN_FEATURE_FILES = ['BDD/Features/**/*.feature'];

const ROOT_DIR = path.resolve(__dirname, '..');
const REPORTS_DIR = path.join(ROOT_DIR, 'reports');
const SCREENSHOT_DIR = path.join(REPORTS_DIR, 'screenshot');
const VIDEOS_DIR = path.join(REPORTS_DIR, 'videos');

const REPORT_MEDIA_DIRS = {
  screenshotPassed: path.join(SCREENSHOT_DIR, 'passed'),
  screenshotFailed: path.join(SCREENSHOT_DIR, 'failed'),
  videosPassed: path.join(VIDEOS_DIR, 'passed'),
  videosFailed: path.join(VIDEOS_DIR, 'failed'),
};

const DEVICE_REPORTS_DIR =
  process.env.DEVICE_REPORTS_DIR || path.join(os.homedir(), 'Documents', 'Ixigo_Reports');
const DEVICE_SCREENSHOT_DIR = path.join(DEVICE_REPORTS_DIR, 'screenshot');
const DEVICE_VIDEOS_DIR = path.join(DEVICE_REPORTS_DIR, 'videos');

const DEVICE_MEDIA_DIRS = {
  screenshotPassed: path.join(DEVICE_SCREENSHOT_DIR, 'passed'),
  screenshotFailed: path.join(DEVICE_SCREENSHOT_DIR, 'failed'),
  videosPassed: path.join(DEVICE_VIDEOS_DIR, 'passed'),
  videosFailed: path.join(DEVICE_VIDEOS_DIR, 'failed'),
};

const PLAYWRIGHT_DEVICE_MAP = {
  chromium: 'Desktop Chrome',
  firefox: 'Desktop Firefox',
  webkit: 'Desktop Safari',
};

/**
 * Builds a Cucumber profile config supporting feature paths, tags, custom HTML reports,
 * CLI .feature overrides, parallel cross-browser workers, and headed/headless flags.
 */
function createCucumberProfile({
  paths,
  tags,
  reportName = 'cucumber-report.html',
  jsonReportName = 'cucumber-report.json',
  browsers,
  parallel = SUPPORTED_BROWSERS.length,
  worldParameters = {},
} = {}) {
  const cliFeaturePaths = process.argv
    .slice(2)
    .filter((arg) => /\.feature(:\d+)*$/i.test(arg));

  const mergedWorldParams = {
    ...(browsers ? { browsers } : {}),
    ...(process.env.HEADED === 'true' ? { headed: true } : {}),
    ...worldParameters,
  };

  const profile = {
    ...(cliFeaturePaths.length === 0 && paths ? { paths } : {}),
    require: ['BDD/Hooks/**/*.js', 'BDD/stepDefinitions/**/*.js'],
    format: [
      'progress-bar',
      'summary',
      `html:reports/${reportName}`,
      `json:reports/${jsonReportName}`,
    ],
    formatOptions: {
      snippetInterface: 'async-await',
    },
    parallel,
    retry: 1,
    worldParameters: mergedWorldParams,
  };

  if (tags) {
    profile.tags = tags;
  }
  return profile;
}

/**
 * Builds Playwright test project definitions across all supported browsers.
 */
function getPlaywrightProjects(devices) {
  return SUPPORTED_BROWSERS.map((name) => ({
    name,
    use: {
      ...devices[PLAYWRIGHT_DEVICE_MAP[name]],
      viewport: DEFAULT_VIEWPORT,
    },
  }));
}

module.exports = {
  BASE_URL,
  DEFAULT_VIEWPORT,
  SUPPORTED_BROWSERS,
  TRAIN_FEATURE_FILES,
  REPORTS_DIR,
  REPORT_MEDIA_DIRS,
  DEVICE_REPORTS_DIR,
  DEVICE_MEDIA_DIRS,
  createCucumberProfile,
  getPlaywrightProjects,
};
