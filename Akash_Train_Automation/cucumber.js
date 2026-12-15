// Common Cucumber settings shared by every browser profile
const common = {
  // Where to find Gherkin .feature files
  paths: ['BDD/features/**/*.feature'],
  // Load Hooks and Step Definitions before running scenarios
  require: ['BDD/Hooks/**/*.js', 'BDD/StepDefinitions/**/*.js'],
  formatOptions: { snippetInterface: 'async-await' },
};

// Profiles you can select with "-p chrome", "-p firefox", or "-p edge"
module.exports = {
  default: {
    ...common,
    format: ['progress-bar', 'html:reports/cucumber-chrome-report.html'],
    worldParameters: { browser: 'chrome' },
  },
  chrome: {
    ...common,
    format: ['progress-bar', 'html:reports/cucumber-chrome-report.html'],
    worldParameters: { browser: 'chrome' },
  },
  firefox: {
    ...common,
    format: ['progress-bar', 'html:reports/cucumber-firefox-report.html'],
    worldParameters: { browser: 'firefox' },
  },
  edge: {
    ...common,
    format: ['progress-bar', 'html:reports/cucumber-edge-report.html'],
    worldParameters: { browser: 'edge' },
  },
};
