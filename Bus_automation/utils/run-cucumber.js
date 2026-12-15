const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');
const { SUPPORTED_BROWSERS, getBrowserName } = require('./browser');

const args = process.argv.slice(2);
const isParallel = args.includes('--parallel');
const featureArgIndex = args.findIndex((arg) => arg.endsWith('.feature'));
const featurePath = featureArgIndex >= 0 ? args[featureArgIndex] : null;
const flagBrowsers = SUPPORTED_BROWSERS.filter((name) =>
  args.includes(`--${name}`),
);
const keyValueBrowsers = args
  .filter((arg) => arg.startsWith('--browser='))
  .map((arg) => arg.slice('--browser='.length));
const selectedBrowsers = [...new Set([...flagBrowsers, ...keyValueBrowsers])];

const cucumberArgs = args.filter(
  (arg) =>
    !arg.startsWith('--browser=') &&
    !arg.endsWith('.feature') &&
    arg !== '--parallel' && arg !== '--sequential' &&
    !SUPPORTED_BROWSERS.includes(arg.replace(/^--/, '')),
);

const browsers = selectedBrowsers.length
  ? selectedBrowsers.map(getBrowserName)
  : SUPPORTED_BROWSERS;
const cucumberCli = path.resolve(
  __dirname,
  '../node_modules/@cucumber/cucumber/bin/cucumber.js',
);

// Cucumber merges positional feature paths with paths from the selected
// profile. Build a temporary profile config when a specific feature is given
// so the default wildcard cannot pull in the rest of the suite.
let temporaryConfigPath;
if (featurePath) {
  const featureAbsolutePath = path.resolve(process.cwd(), featurePath);
  if (!fs.existsSync(featureAbsolutePath) || path.extname(featureAbsolutePath) !== '.feature') {
    throw new Error(`Feature file not found: ${featurePath}`);
  }
  const rootConfig = require(path.resolve(__dirname, '../cucumber.js'));
  const profileConfigs = Object.fromEntries(
    Object.entries(rootConfig).map(([name, config]) => [name, {
      ...config,
      paths: [featureAbsolutePath],
    }]),
  );
  temporaryConfigPath = path.resolve(__dirname, `../.ixigo-cucumber-${process.pid}.js`);
  fs.writeFileSync(
    temporaryConfigPath,
    `module.exports = ${JSON.stringify(profileConfigs, null, 2)};\n`,
    'utf8',
  );
}

function runBrowser(browserName) {
  return new Promise((resolve) => {
    console.log(`\nRunning Cucumber tests in ${browserName}...\n`);

    const child = spawn(
      process.execPath,
      [cucumberCli, ...(temporaryConfigPath ? [`--config=${path.basename(temporaryConfigPath)}`] : []), `--profile=${browserName}`, ...cucumberArgs],
      {
        cwd: path.resolve(__dirname, '..'),
        env: { ...process.env, BROWSER: browserName },
        stdio: 'inherit',
      },
    );

    child.once('error', (error) => {
      console.error(`Failed to start ${browserName} Cucumber run:`, error);
      resolve({ browserName, exitCode: 1 });
    });
    child.once('close', (code, signal) => {
      if (signal) {
        console.error(`${browserName} Cucumber run stopped by signal ${signal}.`);
      }
      resolve({ browserName, exitCode: code === 0 ? 0 : code || 1 });
    });
  });
}

const runAll = isParallel
  ? Promise.all(browsers.map(runBrowser))
  : browsers.reduce(
      (chain, browserName) => chain.then(async (results) => {
        results.push(await runBrowser(browserName));
        return results;
      }),
      Promise.resolve([]),
    );

runAll.then((results) => {
  if (temporaryConfigPath) {
    try { fs.unlinkSync(temporaryConfigPath); } catch { /* best effort */ }
  }
  const failedBrowsers = results
    .filter((result) => result.exitCode !== 0)
    .map((result) => result.browserName);

  if (failedBrowsers.length > 0) {
    console.error(`Cucumber runs failed for: ${failedBrowsers.join(', ')}.`);
    process.exitCode = 1;
    return;
  }

  console.log(`\nCucumber runs passed in: ${browsers.join(', ')}.`);
});
