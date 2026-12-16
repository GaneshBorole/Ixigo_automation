import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { ConfigReader } from './ConfigReader.js';

const require = createRequire(import.meta.url);

const jsonReportPath = path.resolve(process.cwd(), 'reports', 'cucumber-report.json');
const htmlOutputDir = path.resolve(process.cwd(), 'reports', 'rich-report');

if (!fs.existsSync(jsonReportPath)) {
    console.warn(`Cucumber JSON report not found at: ${jsonReportPath}`);
    process.exit(0);
}

let reporter;
try {
    reporter = require('multiple-cucumber-html-reporter');
} catch {
    console.warn(
        'Optional dependency "multiple-cucumber-html-reporter" is not installed yet. Run "npm install" to enable rich HTML dashboards.'
    );
    process.exit(0);
}

const config = ConfigReader.getConfig();

reporter.generate({
    jsonDir: path.dirname(jsonReportPath),
    reportPath: htmlOutputDir,
    reportName: 'Ixigo Automation Execution Report',
    pageTitle: 'Ixigo Automation Report',
    displayDuration: true,
    metadata: {
        browser: {
            name: config.browser,
            version: 'latest',
        },
        device: 'Local / CI Runner',
        platform: {
            name: process.platform,
            version: process.version,
        },
    },
    customData: {
        title: 'Execution Configuration',
        data: [
            { label: 'Base URL', value: config.baseUrl },
            { label: 'Browser', value: config.browser },
            { label: 'Headless', value: String(config.headless) },
            { label: 'Parallel Workers', value: String(config.parallel) },
        ],
    },
});
