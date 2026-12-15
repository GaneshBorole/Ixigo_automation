module.exports = {
  "default": {
    "paths": [
      "C:\\Bus Test Automation\\Ixigo_automation\\Bus_automation\\BDD\\Features\\BusSearchParameterized.feature"
    ],
    "require": [
      "BDD/Hooks/**/*.js",
      "BDD/stepDefinitions/**/*.js"
    ],
    "worldParameters": {
      "browserName": "chromium"
    },
    "format": [
      "progress-bar",
      "html:reports/cucumber-report.html",
      "json:reports/cucumber-report.json"
    ]
  },
  "chromium": {
    "paths": [
      "C:\\Bus Test Automation\\Ixigo_automation\\Bus_automation\\BDD\\Features\\BusSearchParameterized.feature"
    ],
    "require": [
      "BDD/Hooks/**/*.js",
      "BDD/stepDefinitions/**/*.js"
    ],
    "worldParameters": {
      "browserName": "chromium"
    },
    "format": [
      "progress-bar",
      "html:reports/cucumber-report-chromium.html",
      "json:reports/cucumber-report-chromium.json"
    ]
  },
  "firefox": {
    "paths": [
      "C:\\Bus Test Automation\\Ixigo_automation\\Bus_automation\\BDD\\Features\\BusSearchParameterized.feature"
    ],
    "require": [
      "BDD/Hooks/**/*.js",
      "BDD/stepDefinitions/**/*.js"
    ],
    "worldParameters": {
      "browserName": "firefox"
    },
    "format": [
      "progress-bar",
      "html:reports/cucumber-report-chromium.html",
      "json:reports/cucumber-report-chromium.json"
    ]
  },
  "webkit": {
    "paths": [
      "C:\\Bus Test Automation\\Ixigo_automation\\Bus_automation\\BDD\\Features\\BusSearchParameterized.feature"
    ],
    "require": [
      "BDD/Hooks/**/*.js",
      "BDD/stepDefinitions/**/*.js"
    ],
    "worldParameters": {
      "browserName": "webkit"
    },
    "format": [
      "progress-bar",
      "html:reports/cucumber-report-chromium.html",
      "json:reports/cucumber-report-chromium.json"
    ]
  },
  "resultsAndBooking": {
    "paths": [
      "C:\\Bus Test Automation\\Ixigo_automation\\Bus_automation\\BDD\\Features\\BusSearchParameterized.feature"
    ],
    "require": [
      "BDD/Hooks/**/*.js",
      "BDD/stepDefinitions/BusResultsParameterized.steps.js",
      "BDD/stepDefinitions/BusBookingParameterized.steps.js"
    ],
    "format": [
      "progress-bar",
      "html:reports/cucumber-report.html",
      "json:reports/cucumber-report.json"
    ]
  }
};
