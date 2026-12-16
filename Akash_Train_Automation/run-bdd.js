// Helper script to run Cucumber BDD tests across Chrome, Firefox, and Edge (sequential or parallel)
const { spawn } = require('child_process');
const path = require('path');

const BROWSERS = ['chrome', 'firefox', 'edge'];
// Path to Cucumber CLI inside node_modules
const CUCUMBER_BIN = path.join(
  path.dirname(require.resolve('@cucumber/cucumber/package.json')),
  'bin',
  'cucumber.js'
);

/**
 * Read "--mode=sequential" or "--mode=parallel" from CLI arguments and pass any other flags to Cucumber.
 * @param {string[]} argv
 */
function parseArgs(argv) {
  let mode = 'sequential';
  const extraArgs = [];

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg.startsWith('--mode=')) {
      mode = arg.split('=')[1].toLowerCase();
    } else if (arg === '--mode' && argv[i + 1]) {
      mode = argv[++i].toLowerCase();
    } else {
      extraArgs.push(arg);
    }
  }

  if (mode !== 'sequential' && mode !== 'parallel') {
    throw new Error(`Unsupported mode "${mode}". Use "sequential" or "parallel".`);
  }

  return { mode, extraArgs };
}

/**
 * Add [CHROME]/[FIREFOX]/[EDGE] before each log line when running in parallel so logs stay readable.
 */
function pipeWithPrefix(stream, label, target) {
  let buffer = '';
  stream.on('data', (chunk) => {
    buffer += chunk.toString();
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop();
    for (const line of lines) {
      target.write(`[${label}] ${line}\n`);
    }
  });
  stream.on('end', () => {
    if (buffer.length > 0) {
      target.write(`[${label}] ${buffer}\n`);
    }
  });
}

/**
 * Run Cucumber tests for one browser profile (chrome, firefox, or edge).
 * @param {string} browserName
 * @param {string[]} extraArgs
 * @param {boolean} prefixOutput
 */
function runBrowser(browserName, extraArgs, prefixOutput) {
  return new Promise((resolve) => {
    const startTime = Date.now();
    const label = browserName.toUpperCase();
    const args = [CUCUMBER_BIN, '-p', browserName, ...extraArgs];

    console.log(`\n=== Starting ${label} ===`);
    const child = spawn(process.execPath, args, {
      cwd: path.resolve(__dirname),
      stdio: prefixOutput ? ['ignore', 'pipe', 'pipe'] : 'inherit',
      shell: false,
    });

    if (prefixOutput) {
      pipeWithPrefix(child.stdout, label, process.stdout);
      pipeWithPrefix(child.stderr, label, process.stderr);
    }

    child.on('close', (code) => {
      const seconds = ((Date.now() - startTime) / 1000).toFixed(1);
      resolve({ browser: browserName, code: code ?? 1, seconds });
    });
  });
}

async function main() {
  const { mode, extraArgs } = parseArgs(process.argv.slice(2));
  console.log(`Running Cucumber BDD across [${BROWSERS.join(', ')}] in ${mode.toUpperCase()} mode...`);

  const results = [];
  if (mode === 'parallel') {
    // Start all 3 browsers at the same time
    const parallelResults = await Promise.all(
      BROWSERS.map((browser) => runBrowser(browser, extraArgs, true))
    );
    results.push(...parallelResults);
  } else {
    // Run one browser after another
    for (const browser of BROWSERS) {
      const result = await runBrowser(browser, extraArgs, false);
      results.push(result);
    }
  }

  // Print final pass/fail summary for all 3 browsers
  console.log('\n=== Multi-Browser Summary ===');
  let hasFailure = false;
  for (const res of results) {
    const status = res.code === 0 ? 'PASSED' : `FAILED (exit ${res.code})`;
    if (res.code !== 0) hasFailure = true;
    console.log(`  ${res.browser.padEnd(8)} : ${status} (${res.seconds}s)`);
  }

  process.exit(hasFailure ? 1 : 0);
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
