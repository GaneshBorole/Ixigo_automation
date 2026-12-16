const fs = require('fs');
const path = require('path');
const {
  AfterAll,
  AfterStep,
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
const { writeCustomReportPair } = require('../../tests/Utils/customReportGenerator');

// Give every Cucumber step and hook up to 90 seconds before timing out
setDefaultTimeout(90000);

const PROJECT_ROOT = path.resolve(__dirname, '../..');
const REPORTS_DIR = path.join(PROJECT_ROOT, 'reports');

// Browser launch settings for Chrome, Firefox, and Edge
const BROWSER_CONFIG = {
  chrome: { launcher: chromium, channel: 'chrome', device: devices['Desktop Chrome'] },
  firefox: { launcher: firefox, device: devices['Desktop Firefox'] },
  edge: { launcher: chromium, channel: 'msedge', device: devices['Desktop Edge'] },
};

/**
 * Clean a scenario name so it can be safely used as a screenshot/video filename.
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
 * CustomWorld is shared across Given / When / Then steps of a single scenario.
 * Each scenario gets its own browser tab (page), Page Actions, and temporary test variables.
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
    this.failedStepText = '';
    this.scenarioStartTime = Date.now();
  }
}

setWorldConstructor(CustomWorld);

let browser;
let activeBrowserName;
const scenarioResults = [];
const suiteStartTime = Date.now();

/**
 * Races a promise against a timeout, clearing the timer once settled.
 * @template T
 * @param {Promise<T>} promise
 * @param {number} ms
 * @param {string} label
 * @returns {Promise<T>}
 */
function withTimeout(promise, ms, label) {
  let timer;
  return Promise.race([
    promise.finally(() => clearTimeout(timer)),
    new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms);
    }),
  ]);
}

/**
 * Closes the shared browser safely and force-kills its OS process if closing hangs.
 */
async function closeBrowserSafely() {
  if (!browser) return;
  const current = browser;
  const proc = typeof current.process === 'function' ? current.process() : null;
  browser = null;
  activeBrowserName = null;

  try {
    await withTimeout(current.close().catch(() => {}), 5000, 'browser.close');
  } catch {
    try {
      proc?.kill('SIGKILL');
    } catch {
      // Ignore if process already exited
    }
  }
}

/**
 * Returns a connected browser for the requested profile, relaunching if disconnected or switched.
 * @param {string} browserName
 * @param {typeof BROWSER_CONFIG[keyof typeof BROWSER_CONFIG]} selected
 */
async function ensureBrowser(browserName, selected) {
  if (browser && activeBrowserName === browserName && browser.isConnected()) {
    return browser;
  }

  await closeBrowserSafely();
  const headless = process.env.HEADLESS === 'true';
  const launchOptions = { headless };
  if (selected.channel) launchOptions.channel = selected.channel;
  browser = await selected.launcher.launch(launchOptions);
  activeBrowserName = browserName;
  return browser;
}

/**
 * Creates a fresh context and page, automatically restarting a hung or closed browser once.
 * @param {string} browserName
 * @param {typeof BROWSER_CONFIG[keyof typeof BROWSER_CONFIG]} selected
 * @param {string} tmpVideoDir
 */
async function openContextAndPage(browserName, selected, tmpVideoDir) {
  for (let attempt = 0; attempt < 2; attempt++) {
    let context = null;
    try {
      const activeBrowser = await ensureBrowser(browserName, selected);
      context = await withTimeout(
        activeBrowser.newContext({
          ...selected.device,
          recordVideo: {
            dir: tmpVideoDir,
            size: { width: 800, height: 450 },
          },
        }),
        20000,
        'browser.newContext'
      );
      const page = await withTimeout(context.newPage(), 15000, 'context.newPage');
      return { context, page };
    } catch (err) {
      if (context) {
        await withTimeout(context.close().catch(() => {}), 3000, 'context.close').catch(() => {});
      }
      await closeBrowserSafely();
      if (attempt === 1) throw err;
    }
  }
}

// Runs before every Cucumber scenario: opens a clean browser tab, starts video recording, and creates Page Actions
Before(async function () {
  const browserName = (process.env.BROWSER || this.parameters?.browser || 'chrome').toLowerCase();
  const selected = BROWSER_CONFIG[browserName];
  if (!selected) {
    throw new Error(`Unsupported browser "${browserName}". Use chrome, firefox, or edge.`);
  }

  this.browserName = browserName;

  // Temporary folder where Playwright records video while the scenario is running
  const tmpVideoDir = path.join(REPORTS_DIR, 'videos', browserName, '_tmp');
  fs.mkdirSync(tmpVideoDir, { recursive: true });

  const { context, page } = await openContextAndPage(browserName, selected, tmpVideoDir);
  this.context = context;
  this.page = page;
  // Create Page Action objects so Step Definitions can call their methods
  this.trainActions = new PageActionTrain(this.page);
  this.trainByNameActions = new PageActionTrainByName(this.page);
  this.seatAvailActions = new PageActionSeatAvailability(this.page);
  this.pnrActions = new PageActionPNRStatus(this.page);
  this.trainDateActions = new PageActionTrainDate(this.page);
  this.failedStepText = '';
  this.scenarioStartTime = Date.now();
});

// Track the exact Gherkin step text whenever a step fails so the custom report shows where it failed
AfterStep(function ({ pickleStep, result }) {
  if (result?.status === Status.FAILED && !this.failedStepText) {
    this.failedStepText = pickleStep?.text || '';
  }
});

// Runs after every Cucumber scenario: saves screenshot + video into passed/failed folder and attaches to HTML report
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
  let screenshotRelPath = '';
  let videoRelPath = '';

  // 1. Take screenshot before closing the page and attach it to Cucumber HTML report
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
      screenshotRelPath = path.relative(REPORTS_DIR, screenshotPath).replace(/\\/g, '/');
      await this.attach(screenshot, 'image/png');
    } catch {
      // Ignore screenshot errors if page was already closed
    }
  }

  // 2. Close the browser context first (Playwright only finishes writing the video after context closes)
  const video = this.page ? this.page.video() : null;
  if (this.context) {
    let contextClosed = false;
    try {
      await withTimeout(
        this.context.close().then(
          () => {
            contextClosed = true;
          },
          () => {
            contextClosed = true;
          }
        ),
        10000,
        'After context.close'
      );
    } catch {
      // Timed out closing context; reset browser below so next scenario stays healthy
    }
    if (!contextClosed) {
      await closeBrowserSafely();
    }
  }

  // 3. Move the finished video from _tmp into reports/videos/<browser>/<passed|failed>/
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
      videoRelPath = path.relative(REPORTS_DIR, finalVideoPath).replace(/\\/g, '/');
      const relativeVideoPath = path.relative(PROJECT_ROOT, finalVideoPath).replace(/\\/g, '/');
      await this.attach(`Video recorded (${statusFolder}): ${relativeVideoPath}`, 'text/plain');
    } catch {
      // Ignore video save errors if context aborted early
    }
  }

  // 4. Record scenario result for the customized HTML reports generated in AfterAll
  const durationObj = scenario.result?.duration;
  const durationMs = durationObj
    ? (durationObj.seconds || 0) * 1000 + Math.round((durationObj.nanos || 0) / 1e6)
    : Date.now() - (this.scenarioStartTime || Date.now());
  const normalizedStatus =
    scenario.result?.status === Status.PASSED
      ? 'PASSED'
      : scenario.result?.status === Status.FAILED
      ? 'FAILED'
      : 'SKIPPED';

  scenarioResults.push({
    suite: scenario.gherkinDocument?.feature?.name || 'Feature',
    name: scenario.pickle?.name || 'Scenario',
    tags: (scenario.pickle?.tags || []).map((t) => t.name),
    browser: browserName,
    status: normalizedStatus,
    durationMs,
    failedStep: this.failedStepText || '',
    errorMessage: scenario.result?.message || '',
    screenshotPath: screenshotRelPath,
    videoPath: videoRelPath,
  });
});

// Runs once after all scenarios finish: closes the shared browser and generates custom + failed-only HTML reports
AfterAll(async function () {
  await closeBrowserSafely();

  if (scenarioResults.length > 0) {
    const reportBrowser = scenarioResults[0].browser || 'chrome';
    const { fullPath, failedPath, failedCount } = writeCustomReportPair({
      title: `BDD Train Automation (${reportBrowser.toUpperCase()}) - Customized Report`,
      subtitle: 'Cucumber Scenarios with Failed Step Details, Screenshots & Videos',
      outputDir: REPORTS_DIR,
      fullFileName: `custom-${reportBrowser}-report.html`,
      failedFileName: `failed-${reportBrowser}-report.html`,
      records: scenarioResults,
      totalDurationMs: Date.now() - suiteStartTime,
    });
    console.log(`\nCustom BDD Report : ${fullPath}`);
    console.log(`Failed BDD Report : ${failedPath} (Failed: ${failedCount})`);
  }
});
