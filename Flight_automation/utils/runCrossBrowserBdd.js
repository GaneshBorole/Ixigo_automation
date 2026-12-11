import { spawn } from 'child_process';

const browsers = ['chromium', 'firefox', 'webkit'];
const rawArgs = process.argv.slice(2);
const isHeaded = rawArgs.includes('--headed');
const extraArgs = rawArgs.filter((arg) => arg !== '--headed');

console.log(`\n🚀 Starting parallel cross-browser execution on: ${browsers.join(', ')}${isHeaded ? ' (HEADED)' : ''}\n`);

const runBrowser = (browser) => {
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
      console.log(`\n✅ Finished ${browser} with exit code ${code}`);
      resolve({ browser, code });
    });
  });
};

//const results = await Promise.all(browsers.map(runBrowser)); //parallel execution

//✅ REPLACE WITH THIS (Sequential execution - one browser at a time):
const results = [];
for (const browser of browsers) {
  results.push(await runBrowser(browser));
}


const failed = results.filter((r) => r.code !== 0);
if (failed.length > 0) {
  console.error(`\n❌ Failed on: ${failed.map((f) => f.browser).join(', ')}`);
  process.exit(1);
}

console.log('\n🎉 All parallel browser runs passed!');
