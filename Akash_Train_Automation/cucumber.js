const common = {
  paths: ['BDD/features/**/*.feature'],
  require: ['BDD/Hooks/**/*.js', 'BDD/StepDefinitions/**/*.js'],
  formatOptions: { snippetInterface: 'async-await' },
};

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
