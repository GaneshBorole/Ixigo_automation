import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const cliFeaturePaths = process.argv.slice(2).filter((arg) => /\.feature(:\d+)*$/i.test(arg));
const isHeaded = process.env.HEADED === 'true';

const allFeatureFiles = ['BDD/features/**/*.feature'];

const common = {
  import: ['BDD/hooks/**/*.js', 'BDD/step-definitions/**/*.js'],
  parallel: Number(process.env.PARALLEL) || 1,
  formatOptions: {
    snippetInterface: 'async-await',
  },
};

const reportDirectory = path.resolve(__dirname, 'reports');
fs.mkdirSync(reportDirectory, { recursive: true });

function createProfile({ paths, tags, reportName, jsonReportName, worldParameters = {} }) {
  const resolvedPaths = cliFeaturePaths.length > 0 ? cliFeaturePaths : paths;
  const profile = {
    ...common,
    ...(cliFeaturePaths.length > 0 ? {} : { paths: resolvedPaths }),
    format: [
      'pretty',
      `html:reports/${reportName}`,
      `json:reports/${jsonReportName || reportName.replace(/\.html$/i, '.json')}`,
    ],
    worldParameters: {
      browser: process.env.BROWSER || 'chromium',
      headed: isHeaded,
      ...worldParameters,
    },
  };

  if (tags) profile.tags = tags;
  return profile;
}

export default createProfile({
  paths: allFeatureFiles,
  reportName: 'cucumber-report.html',
});

// Vertical profiles
export const flights = createProfile({
  paths: ['BDD/features/flights/**/*.feature'],
  reportName: 'flights-report.html',
});

export const trains = createProfile({
  paths: ['BDD/features/trains/**/*.feature'],
  reportName: 'trains-report.html',
});

export const buses = createProfile({
  paths: ['BDD/features/buses/**/*.feature'],
  reportName: 'buses-report.html',
});

export const hotels = createProfile({
  paths: ['BDD/features/hotels/**/*.feature'],
  reportName: 'hotels-report.html',
});

// Cross-browser profiles
export const chromium = createProfile({
  paths: allFeatureFiles,
  reportName: 'chromium-report.html',
  worldParameters: { browser: 'chromium' },
});

export const firefox = createProfile({
  paths: allFeatureFiles,
  reportName: 'firefox-report.html',
  worldParameters: { browser: 'firefox' },
});

export const webkit = createProfile({
  paths: allFeatureFiles,
  reportName: 'webkit-report.html',
  worldParameters: { browser: 'webkit' },
});

export const headed = createProfile({
  paths: allFeatureFiles,
  reportName: 'headed-report.html',
  worldParameters: { browser: process.env.BROWSER || 'chromium', headed: true },
});

// Tag profiles
export const positive = createProfile({
  paths: allFeatureFiles,
  tags: '@positive or @Positive',
  reportName: 'positive-report.html',
});

export const negative = createProfile({
  paths: allFeatureFiles,
  tags: '@negative or @Negative',
  reportName: 'negative-report.html',
});

export const datadriven = createProfile({
  paths: allFeatureFiles,
  tags: '@datadriven or @DataDriven or @data-driven',
  reportName: 'data-driven-report.html',
});

export const parameterized = createProfile({
  paths: allFeatureFiles,
  tags: '@parameterized or @Parameterized',
  reportName: 'parameterized-report.html',
});
