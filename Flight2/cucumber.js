const { isMainThread } = require('worker_threads');
const path = require('path');
const { ConfigReader } = require('./utils/ConfigReader');
const { BrowserFactory } = require('./utils/browserUtils');
const { createRunReportContext } = require('./utils/ReportingPlugin');

const config = ConfigReader.getConfig();
const isDryRun = process.argv.includes('--dry-run');

if (
    isMainThread &&
    process.env.KEEP_EXISTING_ARTIFACTS !== '1' &&
    !isDryRun
) {
    BrowserFactory.clearPreviousArtifacts();
}

let reportCtx = null;
if (isMainThread && !isDryRun) {
    if (process.env.IXIGO_REPORT_DIR && process.env.IXIGO_REPORT_TS) {
        const ts = process.env.IXIGO_REPORT_TS;
        const relDir = path.relative(process.cwd(), process.env.IXIGO_REPORT_DIR).replace(/\\/g, '/');
        reportCtx = {
            reportDir: process.env.IXIGO_REPORT_DIR,
            stamp: ts,
            htmlPath: path.posix.join(relDir, `cucumber-report_${ts}.html`),
            jsonPath: path.posix.join(relDir, `cucumber-report_${ts}.json`),
        };
    } else {
        reportCtx = createRunReportContext({
            argv: process.argv.slice(2),
            browser: config.browser,
        });
        process.env.IXIGO_REPORT_DIR = reportCtx.reportDir;
        process.env.IXIGO_REPORT_TS = reportCtx.stamp;
        process.env.IXIGO_REPORT_DISPLAY_DT = reportCtx.displayDateTime;
        process.env.IXIGO_RUN_LABEL = reportCtx.runLabel;
    }
}

const baseProfile = {
    import: [
        'BDD/Hooks/**/*.js',
        'BDD/StepDefinitions/**/*.js',
    ],

    plugin: [
        './utils/ReportingPlugin.js',
    ],

    parallel: config.parallel,

    format: reportCtx
        ? [
            'progress-bar',
            'summary',
            `html:${reportCtx.htmlPath}`,
            `json:${reportCtx.jsonPath}`,
        ]
        : [
            'progress-bar',
            'summary',
            'html:reports/index.html',
            'json:reports/cucumber-report.json',
        ],
};

function createFeatureProfile(featurePath) {
    return {
        ...baseProfile,
        paths: [featurePath],
    };
}

module.exports = {
    default: baseProfile,
    flightSearch: createFeatureProfile('BDD/features/flightSearch.feature'),
    groupBooking: createFeatureProfile('BDD/features/groupBooking.feature'),
    groupBooking02: createFeatureProfile('BDD/features/groupBooking02.feature'),
    plan: createFeatureProfile('BDD/features/plan.feature'),
    planTrip: createFeatureProfile('BDD/features/planTrip.feature'),
    offers: createFeatureProfile('BDD/features/offers.feature'),
};