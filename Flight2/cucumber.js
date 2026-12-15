const { ConfigReader } = require('./utils/ConfigReader');

const config = ConfigReader.getConfig();

module.exports = {
    default: {
        paths: ['BDD/features/**/*.feature'],
        import: [
            'BDD/Hooks/**/*.js',
            'BDD/StepDefinitions/**/*.js',
        ],
        parallel: config.parallel,
        format: [
            'progress-bar',
            'summary',
            'html:reports/index.html',
            'json:reports/cucumber-report.json',
        ],
    },
};
