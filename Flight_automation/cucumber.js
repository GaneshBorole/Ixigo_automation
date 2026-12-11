import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const cliFeaturePaths = process.argv.slice(2).filter((arg) => arg.endsWith('.feature'));
const isHeaded = process.env.HEADED === 'true';

// Sequential (Default: 1 worker at a time)
const common = {
  import: ['BDD/Hooks/**/*.js', 'BDD/StepDefinitions/**/*.js'],
  parallel: 1,
  formatOptions: {
    snippetInterface: 'async-await',
  },
};

// Parallel (Uncomment below and comment above to run 2 scenarios simultaneously)
// const common = {
//   import: ['BDD/Hooks/**/*.js', 'BDD/StepDefinitions/**/*.js'],
//   parallel: 2,
//   formatOptions: {
//     snippetInterface: 'async-await',
//   },
// };

const flightFeatureFiles = [
  'BDD/features/**/*.feature',
];

const reportDirectory = path.resolve(__dirname, 'reports');
fs.mkdirSync(reportDirectory, { recursive: true });

function createProfile({ paths, tags, reportName, worldParameters = {} }) {
  const resolvedPaths = cliFeaturePaths.length > 0 ? cliFeaturePaths : paths;
  const profile = {
    ...common,
    ...(cliFeaturePaths.length > 0 ? {} : { paths: resolvedPaths }),
    format: [
      'progress-bar',
      'summary',
      `html:reports/${reportName}`,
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

// ==========================================
// EXISTING PROFILES
// ==========================================
export default createProfile({
  paths: flightFeatureFiles,
  reportName: 'index.html',
});

export const chromium = createProfile({
  paths: flightFeatureFiles,
  reportName: 'chromium-report.html',
  worldParameters: { browser: 'chromium' },
});

export const firefox = createProfile({
  paths: flightFeatureFiles,
  reportName: 'firefox-report.html',
  worldParameters: { browser: 'firefox' },
});

export const webkit = createProfile({
  paths: flightFeatureFiles,
  reportName: 'webkit-report.html',
  worldParameters: { browser: 'webkit' },
});

// Does NOT override paths so it can be combined with -p planTrip, -p positive, etc.
export const headed = {
  worldParameters: { browser: process.env.BROWSER || 'chromium', headed: true },
};

// ==========================================
// FEATURE & TAG PROFILES
// ==========================================
export const flights = createProfile({
  paths: flightFeatureFiles,
  reportName: 'index.html',
});

export const planTrip = createProfile({
  paths: ['BDD/features/planTrip.feature'],
  reportName: 'plan-trip-report.html',
});

export const positive = createProfile({
  paths: flightFeatureFiles,
  tags: '@positive or @Positive',
  reportName: 'positive-report.html',
});

export const negative = createProfile({
  paths: flightFeatureFiles,
  tags: '@negative or @Negative',
  reportName: 'negative-report.html',
});

export const staticTests = createProfile({
  paths: flightFeatureFiles,
  tags: '@static or @Static',
  reportName: 'static-report.html',
});

export const datadriven = createProfile({
  paths: flightFeatureFiles,
  tags: '@datadriven or @DataDriven or @data-driven',
  reportName: 'data-driven-report.html',
});

export const parameterized = createProfile({
  paths: flightFeatureFiles,
  tags: '@parameterized or @Parameterized',
  reportName: 'parameterized-report.html',
});
