// cucumber.js
const {
  SUPPORTED_BROWSERS,
  TRAIN_FEATURE_FILES,
  createCucumberProfile,
} = require('./utils/browserConfig');
const { ensureReportMediaDirs } = require('./utils/browserLauncher');

ensureReportMediaDirs();

const FEATURE_OR_TAG_PROFILES = new Set([
  'trains',
  'trainDate',
  'pnrStatus',
  'runStatus',
  'seatAvailability',
  'trainByName',
  'positive',
  'negative',
  'datadriven',
  'jsonDriven',
  'excelDriven',
  'excelDataTable',
  'parameterized',
]);

const hasFeatureOrTagProfile = process.argv.some((arg) => FEATURE_OR_TAG_PROFILES.has(arg));
const browserProfilePaths = hasFeatureOrTagProfile ? undefined : TRAIN_FEATURE_FILES;

// ==========================================
// BROWSER PROFILES (3 parallel workers by default)
// ==========================================
const defaultProfile = createCucumberProfile({
  paths: TRAIN_FEATURE_FILES,
  reportName: 'cucumber-report.html',
  browsers: SUPPORTED_BROWSERS,
});

const chromium = createCucumberProfile({
  paths: browserProfilePaths,
  reportName: 'chromium-report.html',
  browsers: ['chromium'],
  worldParameters: { browser: 'chromium' },
});

const firefox = createCucumberProfile({
  paths: browserProfilePaths,
  reportName: 'firefox-report.html',
  browsers: ['firefox'],
  worldParameters: { browser: 'firefox' },
});

const webkit = createCucumberProfile({
  paths: browserProfilePaths,
  reportName: 'webkit-report.html',
  browsers: ['webkit'],
  worldParameters: { browser: 'webkit' },
});

// Does NOT override paths so it can be combined with -p pnrStatus, -p positive, etc.
const headed = {
  worldParameters: {
    headed: true,
  },
};

// ==========================================
// FEATURE PROFILES (run individual feature files)
// ==========================================
const trains = createCucumberProfile({
  paths: TRAIN_FEATURE_FILES,
  reportName: 'cucumber-report.html',
});

const trainDate = createCucumberProfile({
  paths: ['BDD/Features/TrainDate.feature'],
  reportName: 'train-date-report.html',
});

const pnrStatus = createCucumberProfile({
  paths: ['BDD/Features/PnrStatus.feature'],
  reportName: 'pnr-status-report.html',
});

const runStatus = createCucumberProfile({
  paths: ['BDD/Features/RunStatus.feature'],
  reportName: 'run-status-report.html',
});

const seatAvailability = createCucumberProfile({
  paths: ['BDD/Features/SeatAvailability.feature'],
  reportName: 'seat-availability-report.html',
});

const trainByName = createCucumberProfile({
  paths: ['BDD/Features/TrainByName.feature'],
  reportName: 'train-by-name-report.html',
});

// ==========================================
// TAG PROFILES
// ==========================================
const positive = createCucumberProfile({
  paths: TRAIN_FEATURE_FILES,
  tags: '@positive or @Positive',
  reportName: 'positive-report.html',
});

const negative = createCucumberProfile({
  paths: TRAIN_FEATURE_FILES,
  tags: '@negative or @Negative',
  reportName: 'negative-report.html',
});

const datadriven = createCucumberProfile({
  paths: TRAIN_FEATURE_FILES,
  tags: '@datadriven or @DataDriven or @data-driven',
  reportName: 'data-driven-report.html',
});

const jsonDriven = createCucumberProfile({
  paths: TRAIN_FEATURE_FILES,
  tags: '@json-driven',
  reportName: 'json-driven-report.html',
});

const excelDriven = createCucumberProfile({
  paths: TRAIN_FEATURE_FILES,
  tags: '@excel-driven',
  reportName: 'excel-driven-report.html',
});

const excelDataTable = createCucumberProfile({
  paths: TRAIN_FEATURE_FILES,
  tags: '@excel-datatable',
  reportName: 'excel-datatable-report.html',
});

const parameterized = createCucumberProfile({
  paths: TRAIN_FEATURE_FILES,
  tags: '@parameterized or @Parameterized',
  reportName: 'parameterized-report.html',
});

module.exports = {
  default: defaultProfile,
  chromium,
  firefox,
  webkit,
  headed,
  trains,
  trainDate,
  pnrStatus,
  runStatus,
  seatAvailability,
  trainByName,
  positive,
  negative,
  datadriven,
  jsonDriven,
  excelDriven,
  excelDataTable,
  parameterized,
};
