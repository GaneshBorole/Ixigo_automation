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
  retry: 1,
  formatOptions: {
    snippetInterface: 'async-await',
  },
};

// Parallel (Uncomment below and comment above to run 2 scenarios simultaneously)
// const common = {
//   import: ['BDD/Hooks/**/*.js', 'BDD/StepDefinitions/**/*.js'],
//   parallel: 2,
//   retry: 1,
//   formatOptions: {
//     snippetInterface: 'async-await',
//   },
// };

const hotelFeatureFiles = [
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
  paths: hotelFeatureFiles,
  reportName: 'cucumber-report.html',
});

export const chromium = createProfile({
  paths: hotelFeatureFiles,
  reportName: 'chromium-report.html',
  worldParameters: { browser: 'chromium' },
});

export const firefox = createProfile({
  paths: hotelFeatureFiles,
  reportName: 'firefox-report.html',
  worldParameters: { browser: 'firefox' },
});

export const webkit = createProfile({
  paths: hotelFeatureFiles,
  reportName: 'webkit-report.html',
  worldParameters: { browser: 'webkit' },
});

// Does NOT override paths so it can be combined with -p hotelSearch, -p positive, etc.
export const headed = {
  worldParameters: { browser: process.env.BROWSER || 'chromium', headed: true },
};

// ==========================================
// FEATURE & TAG PROFILES
// ==========================================
export const hotels = createProfile({
  paths: hotelFeatureFiles,
  reportName: 'cucumber-report.html',
});

export const hotelSearch = createProfile({
  paths: ['BDD/features/HotelSearch.feature'],
  reportName: 'hotel-search-report.html',
});

export const roomsAndGuests = createProfile({
  paths: ['BDD/features/RoomsAndGuests.feature'],
  reportName: 'rooms-guests-report.html',
});

export const hotelFilters = createProfile({
  paths: ['BDD/features/HotelFilters.feature'],
  reportName: 'hotel-filters-report.html',
});

export const hotelSort = createProfile({
  paths: ['BDD/features/HotelSort.feature'],
  reportName: 'hotel-sort-report.html',
});

export const propertyAndAmenity = createProfile({
  paths: ['BDD/features/PropertyAndAmenity.feature'],
  reportName: 'property-amenity-report.html',
});

export const positive = createProfile({
  paths: hotelFeatureFiles,
  tags: '@positive or @Positive',
  reportName: 'positive-report.html',
});

export const negative = createProfile({
  paths: hotelFeatureFiles,
  tags: '@negative or @Negative',
  reportName: 'negative-report.html',
});

export const staticTests = createProfile({
  paths: hotelFeatureFiles,
  tags: '@static or @Static',
  reportName: 'static-report.html',
});

export const datadriven = createProfile({
  paths: hotelFeatureFiles,
  tags: '@datadriven or @DataDriven or @data-driven',
  reportName: 'data-driven-report.html',
});

export const parameterized = createProfile({
  paths: hotelFeatureFiles,
  tags: '@parameterized or @Parameterized',
  reportName: 'parameterized-report.html',
});
