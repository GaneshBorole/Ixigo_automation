// BDD/Hooks/hooks.js
const { BeforeAll, AfterAll, Before, After, Status, setDefaultTimeout } = require('@cucumber/cucumber');
const { launchBrowser } = require('../../utils/browser');
const { MediaReporter } = require('../../tests/BaseLibrary/MediaReporter.js');
const { BusSearchPageAction } = require('../../tests/PageAction/pageaction.js');
const { BusFiltersPageAction } = require('../../tests/PageAction/busFiltersPageAction.js');
const { BusDiscoveryPageAction } = require('../../tests/PageAction/busDiscoveryPageAction.js');
const { BusResultsPageAction } = require('../../tests/PageAction/busResultsPageAction.js');
const { BusBookingPageAction } = require('../../tests/PageAction/busBookingPageAction.js');

setDefaultTimeout(90 * 1000);

let browser;
let browserName;
let scenarioCount = 0;

async function ensureFreshBrowser() {
  if (browser) {
    const oldBrowser = browser;
    browser = null;
    const closed = await Promise.race([
      oldBrowser.close().then(() => true).catch(() => true),
      new Promise((resolve) => setTimeout(() => resolve(false), 5000)),
    ]);
    if (!closed) {
      try {
        oldBrowser.process()?.kill('SIGKILL');
      } catch {
        // Ignore if process already exited
      }
    }
  }
  const launched = await launchBrowser();
  browser = launched.browser;
  browserName = launched.browserName;
  if (browserName === 'webkit') {
    const warmCtx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    const warmPage = await warmCtx.newPage();
    await warmPage.close();
    await warmCtx.close();
  }
}

BeforeAll(async function () {
  MediaReporter.ensureDirectories();
  await ensureFreshBrowser();
  console.log(`Cucumber browser: ${browserName}`);
});

Before(async function () {
  scenarioCount += 1;
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      if (!browser || !browser.isConnected()) {
        await ensureFreshBrowser();
      }
      const contextOptions = {
        baseURL: 'https://www.ixigo.com',
        viewport: { width: 1280, height: 720 },
      };
      if (browserName !== 'webkit') {
        contextOptions.recordVideo = {
          dir: MediaReporter.getTempVideoDir(),
          size: { width: 1280, height: 720 },
        };
      }
      this.context = await Promise.race([
        browser.newContext(contextOptions),
        new Promise((_, reject) => setTimeout(() => reject(new Error('newContext timeout')), 20000)),
      ]);
      this.page = await Promise.race([
        this.context.newPage(),
        new Promise((_, reject) => setTimeout(() => reject(new Error('newPage timeout')), 20000)),
      ]);
      break;
    } catch (err) {
      if (attempt === 2) throw err;
      await ensureFreshBrowser();
    }
  }
  this.busAction = new BusSearchPageAction(this.page);
  this.busFiltersAction = new BusFiltersPageAction(this.page);
  this.busDiscoveryAction = new BusDiscoveryPageAction(this.page);
  this.busResultsAction = new BusResultsPageAction(this.page);
  this.busBookingAction = new BusBookingPageAction(this.page);
});

After(async function (scenario) {
  const status = scenario.result?.status;
  const isFailed = status === Status.FAILED;
  const isPassed = !isFailed;
  const scenarioName = scenario.pickle?.name || 'scenario';
  const video = this.page ? this.page.video() : null;

  if (this.page) {
    try {
      const captured = await MediaReporter.saveScreenshot(this.page, scenarioName, isPassed, browserName);
      if (isFailed && captured?.buffer) {
        await this.attach(captured.buffer, 'image/png');
      }
    } catch {
      // Ignore screenshot timeout if page/fonts are still loading
    }
    await Promise.race([
      this.page.close().catch(() => {}),
      new Promise((resolve) => setTimeout(resolve, 5000)),
    ]);
  }
  if (this.context) {
    await Promise.race([
      this.context.close().catch(() => {}),
      new Promise((resolve) => setTimeout(resolve, 8000)),
    ]);
  }
  await MediaReporter.saveVideo(video, scenarioName, isPassed, browserName);

  // Periodically recycle browser (or after a failure) so long suites stay clean across Firefox/WebKit
  if (isFailed || scenarioCount % 15 === 0) {
    await ensureFreshBrowser();
  }
});

AfterAll(async function () {
  if (browser) {
    await browser.close();
  }
});
