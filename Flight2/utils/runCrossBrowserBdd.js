const { spawn } = require('child_process');
const path = require('path');
const { ConfigReader } = require('./ConfigReader');
const { BrowserFactory } = require('./browserUtils');
const { formatTimestampParts, createRunReportContext } = require('./ReportingPlugin');

/**
 * Reassembles --tags / -t expressions if npm/Windows cmd.exe
 * splits quoted spaces across argv.
 *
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

                const isContinuation =
                    /^(and|or)$/i.test(next) ||
                    /^(and|or|not)$/i.test(prev);

                if (!isContinuation) break;

                exprParts.push(args[++i]);
            }

            normalized.push(exprParts.join(' '));
        }
    }

    return normalized;
}

// Browser configuration
const configuredBrowsers =
    ConfigReader.getConfig().browser || 'chrome,firefox,edge';

const browsers = (process.env.BROWSER_MATRIX || configuredBrowsers)
    .split(',')
    .map((browser) => browser.trim())
    .filter(Boolean);

// CLI arguments
const extraArgs = normalizeCliArgs(process.argv.slice(2));

// Detect explicitly supplied feature file
const hasFeaturePath = extraArgs.some(
    (arg) =>
        !arg.startsWith('-') &&
        /\.feature$/i.test(arg)
);

// Run all features when no specific feature is provided
if (!hasFeaturePath) {
    extraArgs.unshift('BDD/features/**/*.feature');
}

// Cucumber configuration
const hasFormatArg = extraArgs.some(
    (arg) => arg === '--format' || arg === '-f'
);

const cucumberCli = path.resolve(
    process.cwd(),
    'node_modules',
    '@cucumber',
    'cucumber',
    'bin',
    'cucumber.js'
);

/**
 * Streams a child stdout/stderr stream line-by-line with a browser prefix.
 *
 * @param {NodeJS.ReadableStream} stream
 * @param {string} prefix
 * @param {NodeJS.WritableStream} target
 */
function pipePrefixedStream(stream, prefix, target) {
    let buffer = '';

    stream.on('data', (chunk) => {
        buffer += chunk.toString();
        const lines = buffer.split(/\r?\n/);
        buffer = lines.pop() || '';
        for (const line of lines) {
            target.write(`${prefix} ${line}\n`);
        }
    });

    stream.on('end', () => {
        if (buffer.length > 0) {
            target.write(`${prefix} ${buffer}\n`);
            buffer = '';
        }
    });
}

/**
 * Spawns a single Cucumber BDD run for the given browser and resolves with its result.
 *
 * @param {string} browser
 * @param {string} cliPath
 * @param {string[]} cliArgs
 * @param {boolean} skipDefaultFormat
 * @returns {Promise<{browser: string, status: number, durationMs: number, error?: Error}>}
 */
function runBrowserCucumber(browser, cliPath, cliArgs, skipDefaultFormat, sharedTs, includeBrowserInFolder) {
    return new Promise((resolve) => {
        const startedAt = Date.now();
        const tag = `[${browser.toUpperCase()}]`;
        const isDryRun = cliArgs.includes('--dry-run');

        const reportCtx = !isDryRun
            ? createRunReportContext({
                argv: cliArgs,
                browser,
                sharedStamp: sharedTs.stamp,
                displayDateTime: sharedTs.displayDateTime,
                includeBrowserInFolder,
            })
            : null;

        const formatArgs = skipDefaultFormat
            ? []
            : [
                '--format', 'progress',
                '--format', 'summary',
                '--format', `html:${reportCtx ? reportCtx.htmlPath : `reports/${browser}-report.html`}`,
                '--format', `json:${reportCtx ? reportCtx.jsonPath : `reports/${browser}-report.json`}`,
            ];

        console.log(`${tag} Starting Cucumber execution...`);

        const child = spawn(
            process.execPath,
            [
                cliPath,
                ...formatArgs,
                ...cliArgs,
            ],
            {
                stdio: ['ignore', 'pipe', 'pipe'],
                env: {
                    ...process.env,
                    BROWSER: browser,
                    KEEP_EXISTING_ARTIFACTS: '1',
                    ...(reportCtx
                        ? {
                            IXIGO_REPORT_DIR: reportCtx.reportDir,
                            IXIGO_REPORT_TS: reportCtx.stamp,
                            IXIGO_REPORT_DISPLAY_DT: reportCtx.displayDateTime,
                            IXIGO_RUN_LABEL: reportCtx.runLabel,
                        }
                        : {}),
                },
            }
        );

        pipePrefixedStream(child.stdout, tag, process.stdout);
        pipePrefixedStream(child.stderr, tag, process.stderr);

        child.on('error', (error) => {
            console.error(`${tag} Failed to execute Cucumber:`, error);
            resolve({
                browser,
                status: 1,
                durationMs: Date.now() - startedAt,
                reportDir: reportCtx?.reportDir,
                error,
            });
        });

        child.on('close', (code) => {
            const status = typeof code === 'number' ? code : 1;
            const durationSec = ((Date.now() - startedAt) / 1000).toFixed(2);
            console.log(`${tag} Finished with exit code ${status} (${durationSec}s)`);
            resolve({
                browser,
                status,
                durationMs: Date.now() - startedAt,
                reportDir: reportCtx?.reportDir,
            });
        });
    });
}

async function main() {
    // Clear artifacts once before parallel browser runs
    if (
        !extraArgs.includes('--dry-run') &&
        process.env.KEEP_EXISTING_ARTIFACTS !== '1'
    ) {
        BrowserFactory.clearPreviousArtifacts();
    }

    const sharedTs = formatTimestampParts(new Date());
    const includeBrowserInFolder = browsers.length > 1;

    console.log('\n==============================================');
    console.log(` Parallel Cross-Browser Execution: ${browsers.map((b) => b.toUpperCase()).join(', ')}`);
    console.log('==============================================\n');

    const totalStart = Date.now();
    const results = await Promise.all(
        browsers.map((browser) =>
            runBrowserCucumber(
                browser,
                cucumberCli,
                extraArgs,
                hasFormatArg,
                sharedTs,
                includeBrowserInFolder
            )
        )
    );

    const totalSec = ((Date.now() - totalStart) / 1000).toFixed(2);
    let overallExitCode = 0;

    console.log('\n==============================================');
    console.log(` Cross-browser parallel execution completed in ${totalSec}s`);
    for (const res of results) {
        const state = res.status === 0 ? 'PASSED' : `FAILED (exit ${res.status})`;
        const sec = (res.durationMs / 1000).toFixed(2);
        const dirNote = res.reportDir ? ` -> ${path.relative(process.cwd(), res.reportDir)}` : '';
        console.log(`  - ${res.browser.toUpperCase()}: ${state} (${sec}s)${dirNote}`);
        if (res.status !== 0) {
            overallExitCode = res.status || 1;
        }
    }
    console.log('==============================================\n');

    process.exit(overallExitCode);
}

main();