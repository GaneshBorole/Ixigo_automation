// cucumber.js
const fs = require('fs');
const path = require('path');

/**
 * Ensures the target report path can be overwritten cleanly on Windows.
 * If another process holds a file lock on the existing report, falls back to
 * a timestamped report filename so Cucumber never fails with EBUSY.
 * @param {string} relativePath
 */
function resolveWritableReportPath(relativePath) {
  const fullPath = path.resolve(__dirname, relativePath);
  if (!fs.existsSync(fullPath)) {
    return relativePath;
  }
  try {
    fs.unlinkSync(fullPath);
    return relativePath;
  } catch {
    const ext = path.extname(relativePath);
    const base = relativePath.slice(0, -ext.length);
    return `${base}-${Date.now()}${ext}`;
  }
}

const htmlReport = resolveWritableReportPath('reports/cucumber-report.html');
const jsonReport = resolveWritableReportPath('reports/cucumber-report.json');

const browserName = (process.env.BROWSER || 'chromium').toLowerCase();
const browserReportHtml = resolveWritableReportPath(
  `reports/cucumber-report-${browserName}.html`,
);
const browserReportJson = resolveWritableReportPath(
  `reports/cucumber-report-${browserName}.json`,
);

const defaultConfig = {
  paths: ['BDD/Features/**/*.feature'],
  require: ['BDD/Hooks/**/*.js', 'BDD/stepDefinitions/**/*.js'],
  worldParameters: { browserName },
};

const browserFormat = [
  'progress-bar',
  `html:${browserReportHtml}`,
  `json:${browserReportJson}`,
];

module.exports = {
  default: {
    ...defaultConfig,
    format: [
      'progress-bar',
      `html:${htmlReport}`,
      `json:${jsonReport}`,
    ],
  },
  chromium: {
    ...defaultConfig,
    worldParameters: { browserName: 'chromium' },
    format: browserFormat,
  },
  firefox: {
    ...defaultConfig,
    worldParameters: { browserName: 'firefox' },
    format: browserFormat,
  },
  webkit: {
    ...defaultConfig,
    worldParameters: { browserName: 'webkit' },
    format: browserFormat,
  },
  resultsAndBooking: {
    paths: [
      'BDD/Features/BusResultsParameterized.feature',
      'BDD/Features/BusBookingParameterized.feature',
    ],
    require: [
      'BDD/Hooks/**/*.js',
      'BDD/stepDefinitions/BusResultsParameterized.steps.js',
      'BDD/stepDefinitions/BusBookingParameterized.steps.js',
    ],
    format: [
      'progress-bar',
      `html:${htmlReport}`,
      `json:${jsonReport}`,
    ],
  },
};
