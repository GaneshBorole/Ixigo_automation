import { spawn } from 'node:child_process';

const browsers = ['chromium', 'firefox', 'webkit'];
const rawArgs = process.argv.slice(2);
const isHeaded = rawArgs.includes('--headed');
const isSequential = rawArgs.includes('--sequential');
const extraArgs = rawArgs.filter((arg) => arg !== '--headed' && arg !== '--sequential');

const mode = isSequential ? 'sequential' : 'parallel';
console.log(`\nStarting ${mode} cross-browser execution on: ${browsers.join(', ')}${isHeaded ? ' (HEADED)' : ''}\n`);

function runBrowser(browser) {
  return new Promise((resolve) => {
    const args = ['cucumber-js', '-p', browser, ...extraArgs];
    const command = `npx ${args.join(' ')}`;

    const child = spawn(command, {
      stdio: 'pipe',
      shell: true,
      env: {
        ...process.env,
        ...(isHeaded ? { HEADED: 'true' } : {}),
      },
    });

    child.stdout.on('data', (data) => {
      process.stdout.write(`[${browser.toUpperCase()}] ${data}`);
    });

    child.stderr.on('data', (data) => {
      process.stderr.write(`[${browser.toUpperCase()} ERR] ${data}`);
    });

    child.on('close', (code) => {
      console.log(`\nFinished ${browser} with exit code ${code}`);
      resolve({ browser, code });
    });

    child.on('error', (error) => {
      console.error(`Error running ${browser}:`, error);
      resolve({ browser, code: 1 });
    });
  });
}

let results = [];

if (isSequential) {
  // Sequential execution: one browser at a time
  for (const browser of browsers) {
    results.push(await runBrowser(browser));
  }
} else {
  // Parallel execution: all 3 browsers at the same time
  results = await Promise.all(browsers.map(runBrowser));
}

const failed = results.filter((r) => r.code !== 0);
if (failed.length > 0) {
  console.error(`\nFailed on: ${failed.map((f) => f.browser).join(', ')}`);
  process.exit(1);
}

console.log(`\nAll ${mode} browser runs passed!`);
