const fs = require('fs');
const path = require('path');
const {
  AfterAll,
  Before,
  After,
  Status,
  setDefaultTimeout,
  setWorldConstructor,
  World,
} = require('@cucumber/cucumber');
const { chromium, firefox, devices } = require('@playwright/test');
const { PageActionTrain } = require('../../tests/PageAction/PageActionTrain');
const { PageActionTrainByName } = require('../../tests/PageAction/PageActionTrainByName');
const { PageActionSeatAvailability } = require('../../tests/PageAction/PageActionSeatAvailability');
const { PageActionPNRStatus } = require('../../tests/PageAction/PageActionPNRStatus');
const { PageActionTrainDate } = require('../../tests/PageAction/PageActionTrainDate');

setDefaultTimeout(90000);

const PROJECT_ROOT = path.resolve(__dirname, '../..');
const REPORTS_DIR = path.join(PROJECT_ROOT, 'reports');

const BROWSER_CONFIG = {
  chrome: { launcher: chromium, channel: 'chrome', device: devices['Desktop Chrome'] },
  firefox: { launcher: firefox, device: devices['Desktop Firefox'] },
  edge: { launcher: chromium, channel: 'msedge', device: devices['Desktop Edge'] },
};

/**
 * Converts a scenario name into a filesystem-safe file prefix.
 * @param {string} name
 * @returns {string}
 */
function toSafeFileName(name) {
  return String(name || 'scenario')
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 70);
}

/**
 * CustomWorld holds per-scenario Playwright context, page, and Page Action state.
 */
class CustomWorld extends World {
  constructor(options) {
    super(options);
    this.browserName = 'chrome';
    this.context = null;
    this.page = null;
    this.trainActions = null;
    this.trainByNameActions = null;
    this.seatAvailActions = null;
    this.pnrActions = null;
    this.trainDateActions = null;
    this.beforeSwap = { from: '', to: '' };
    this.excelResults = [];
    this.jsonResults = [];
    this.trainSuggestions = [];
    this.lowerTrainSuggestions = [];
    this.upperTrainSuggestions = [];
    this.seatClassResults = [];
    this.seatCardTexts = [];
    this.pnrFieldValue = '';
    this.pnrJsonConfig = null;
  }
}

setWorldConstructor(CustomWorld);

let browser;
let activeBrowserName;

Before(async function () {
  const browserName = (process.env.BROWSER || this.parameters?.browser || 'chrome').toLowerCase();
  const selected = BROWSER_CONFIG[browserName];
  if (!selected) {
    throw new Error(`Unsupported browser "${browserName}". Use chrome, firefox, or edge.`);
  }

  this.browserName = browserName;

  if (!browser || activeBrowserName !== browserName) {
    if (browser) await browser.close();
    const headless = process.env.HEADLESS === 'true';
    const launchOptions = { headless };
    if (selected.channel) launchOptions.channel = selected.channel;
    browser = await selected.launcher.launch(launchOptions);
    activeBrowserName = browserName;
  }

  const tmpVideoDir = path.join(REPORTS_DIR, 'videos', browserName, '_tmp');
  fs.mkdirSync(tmpVideoDir, { recursive: true });

  this.context = await browser.newContext({
    ...selected.device,
    recordVideo: {
      dir: tmpVideoDir,
      size: { width: 800, height: 450 },
    },
  });
  this.page = await this.context.newPage();
  this.trainActions = new PageActionTrain(this.page);
  this.trainByNameActions = new PageActionTrainByName(this.page);
  this.seatAvailActions = new PageActionSeatAvailability(this.page);
  this.pnrActions = new PageActionPNRStatus(this.page);
  this.trainDateActions = new PageActionTrainDate(this.page);
});

After(async function (scenario) {
  const browserName = this.browserName || 'chrome';
  const statusFolder =
    scenario.result?.status === Status.PASSED
      ? 'passed'
      : scenario.result?.status === Status.FAILED
      ? 'failed'
      : String(scenario.result?.status || 'other').toLowerCase();
  const safeName = toSafeFileName(scenario.pickle?.name);
  const uniqueSuffix = `${Date.now()}-${process.pid}`;

  if (this.page) {
    try {
      const screenshotDir = path.join(REPORTS_DIR, 'screenshots', browserName, statusFolder);
      fs.mkdirSync(screenshotDir, { recursive: true });
      const screenshotPath = path.join(screenshotDir, `${safeName}-${uniqueSuffix}.png`);
      const screenshot = await this.page.screenshot({
        path: screenshotPath,
        fullPage: false,
        timeout: 10000,
      });
      await this.attach(screenshot, 'image/png');
    } catch {
      // Ignore screenshot errors if page was already closed
    }
  }

  const video = this.page ? this.page.video() : null;
  if (this.context) {
    await Promise.race([
      this.context.close().catch(() => {}),
      new Promise((resolve) => setTimeout(resolve, 10000)),
    ]);
  }

  if (video) {
    try {
      const rawVideoPath = await video.path().catch(() => null);
      const videoDir = path.join(REPORTS_DIR, 'videos', browserName, statusFolder);
      fs.mkdirSync(videoDir, { recursive: true });
      const finalVideoPath = path.join(videoDir, `${safeName}-${uniqueSuffix}.webm`);
      await video.saveAs(finalVideoPath);
      if (rawVideoPath && rawVideoPath !== finalVideoPath && fs.existsSync(rawVideoPath)) {
        fs.unlinkSync(rawVideoPath);
      }
      const relativeVideoPath = path.relative(PROJECT_ROOT, finalVideoPath).replace(/\\/g, '/');
      await this.attach(`Video recorded (${statusFolder}): ${relativeVideoPath}`, 'text/plain');
    } catch {
      // Ignore video save errors if context aborted early
    }
  }
});

AfterAll(async function () {
  if (browser) {
    await Promise.race([
      browser.close().catch(() => {}),
      new Promise((resolve) => setTimeout(resolve, 10000)),
    ]);
    browser = null;
  }
});
