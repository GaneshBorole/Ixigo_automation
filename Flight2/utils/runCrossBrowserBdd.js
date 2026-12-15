const { spawnSync } = require('child_process');
const path = require('path');
const { ConfigReader } = require('./ConfigReader');

/**
 * Reassembles --tags / -t expressions if npm/Windows cmd.exe splits quoted spaces across argv.
 * @param {string[]} args
 * @returns {string[]}
 */
function normalizeCliArgs(args) {
    const normalized = [];
    for (let i = 0; i < args.length; i++) {
        const arg = args[i];
        normalized.push(arg);

        if ((arg === '--tags' || arg === '-t') && i + 1 < args.length) {
            const exprParts = [args[++i]];
            while (i + 1 < args.length) {
                const next = args[i + 1];
                const prev = exprParts[exprParts.length - 1];
                const isContinuation = /^(and|or)$/i.test(next) || /^(and|or|not)$/i.test(prev);
                if (!isContinuation) break;
                exprParts.push(args[++i]);
            }
            normalized.push(exprParts.join(' '));
        }
    }
    return normalized;
}

/**
 * Runs Cucumber scenarios sequentially across the Chrome, Firefox, and Edge browser matrix.
 * Forwards any CLI arguments (e.g., --tags "@scenario1", features/groupBooking.feature).
 *
 * Usage:
 *   node utils/runCrossBrowserBdd.js --tags "@scenario1"
 *   npm run test:cucumber:matrix -- --tags "@scenario2 and @csv"
 */
const configuredBrowsers = ConfigReader.getConfig().browser || 'chrome,firefox,edge';
const browsers = (process.env.BROWSER_MATRIX || configuredBrowsers)
    .split(',')
    .map((b) => b.trim())
    .filter(Boolean);

const extraArgs = normalizeCliArgs(process.argv.slice(2));
const hasFormatArg = extraArgs.some((a) => a === '--format' || a === '-f');
const cucumberCli = path.resolve(
    process.cwd(),
    'node_modules',
    '@cucumber',
    'cucumber',
    'bin',
    'cucumber.js'
);

let overallExitCode = 0;

for (const browser of browsers) {
    console.log(`\n=== Running Cucumber matrix browser: ${browser.toUpperCase()} ===`);
    const formatArgs = hasFormatArg
        ? []
        : [
            '--format', 'progress-bar',
            '--format', 'summary',
            '--format', `html:reports/${browser}-report.html`,
            '--format', `json:reports/${browser}-report.json`,
        ];
    const result = spawnSync(process.execPath, [cucumberCli, ...formatArgs, ...extraArgs], {
        stdio: 'inherit',
        env: {
            ...process.env,
            BROWSER: browser,
        },
    });
    if (result.status !== 0) {
        overallExitCode = result.status || 1;
    }
}

process.exit(overallExitCode);
