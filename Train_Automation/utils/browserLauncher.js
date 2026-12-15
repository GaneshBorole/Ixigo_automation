// utils/browserLauncher.js
const fs = require('fs');
const os = require('os');
const path = require('path');
const { chromium, firefox, webkit } = require('playwright');
const {
  BASE_URL,
  DEFAULT_VIEWPORT,
  SUPPORTED_BROWSERS,
  REPORTS_DIR,
  REPORT_MEDIA_DIRS,
  DEVICE_REPORTS_DIR,
  DEVICE_MEDIA_DIRS,
} = require('./browserConfig');

const BROWSER_ENGINES = {
  chromium,
  firefox,
  webkit,
};

const TEMP_VIDEO_DIR = path.join(os.tmpdir(), 'ixigo-train-automation-videos');

/**
 * Ensures project reports/ and device Ixigo_Reports/ screenshot/{passed,failed}
 * and videos/{passed,failed} folders exist.
 */
function ensureReportMediaDirs() {
  fs.mkdirSync(REPORTS_DIR, { recursive: true });
  fs.mkdirSync(TEMP_VIDEO_DIR, { recursive: true });
  for (const dir of Object.values(REPORT_MEDIA_DIRS)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  try {
    fs.mkdirSync(DEVICE_REPORTS_DIR, { recursive: true });
    for (const dir of Object.values(DEVICE_MEDIA_DIRS)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  } catch {
    // Skip device mirror creation if running inside a restricted filesystem sandbox.
  }
}

/**
 * Mirrors a saved media artifact to the corresponding device folder.
 */
function mirrorToDeviceFolder(sourcePath, deviceDir, fileName) {
  try {
    fs.mkdirSync(deviceDir, { recursive: true });
    const destPath = path.join(deviceDir, fileName);
    fs.copyFileSync(sourcePath, destPath);
    return destPath;
  } catch {
    return null;
  }
}

/**
 * Builds a filesystem-safe unique base name for screenshots and videos.
 */
function buildMediaBaseName(prefix, title) {
  const safePrefix = String(prefix || 'browser')
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .slice(0, 30);
  const safeTitle = String(title || 'test')
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 80);
  const uniqueSuffix = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  return `${safePrefix}_${safeTitle}_${uniqueSuffix}`;
}

/**
 * Resolves which browser engine a worker should launch based on BROWSER env var,
 * Cucumber worldParameters.browsers, and CUCUMBER_WORKER_ID.
 */
function resolveBrowserName(worldParameters = {}) {
  const envBrowser = (process.env.BROWSER || '').trim().toLowerCase();
  if (envBrowser && BROWSER_ENGINES[envBrowser]) {
    return envBrowser;
  }

  const singleBrowser = (worldParameters?.browser || '').trim().toLowerCase();
  if (singleBrowser && BROWSER_ENGINES[singleBrowser]) {
    return singleBrowser;
  }

  const browsers =
    Array.isArray(worldParameters?.browsers) && worldParameters.browsers.length > 0
      ? worldParameters.browsers
      : SUPPORTED_BROWSERS;

  const workerId = Number.parseInt(process.env.CUCUMBER_WORKER_ID || '0', 10);
  const index = Number.isNaN(workerId) ? 0 : Math.abs(workerId) % browsers.length;
  const candidate = String(browsers[index]).trim().toLowerCase();
  return BROWSER_ENGINES[candidate] ? candidate : 'chromium';
}

/**
 * Launches a Playwright browser, context (with video recording enabled), and page.
 */
async function launchBrowserContext(worldParameters = {}, overrides = {}) {
  ensureReportMediaDirs();
  const browserName = resolveBrowserName(worldParameters);
  const engine = BROWSER_ENGINES[browserName];
  const headless =
    typeof overrides.headless === 'boolean'
      ? overrides.headless
      : worldParameters?.headed === true || process.env.HEADED === 'true'
        ? false
        : process.env.HEADLESS === 'true';

  const browser = await engine.launch({ headless });
  const context = await browser.newContext({
    baseURL: overrides.baseURL || BASE_URL,
    viewport: overrides.viewport || DEFAULT_VIEWPORT,
    recordVideo: {
      dir: TEMP_VIDEO_DIR,
      size: overrides.viewport || DEFAULT_VIEWPORT,
    },
  });
  const page = await context.newPage();

  return { browserName, browser, context, page };
}

/**
 * Captures and saves passed/failed screenshot & video to both project reports/
 * and the user's device folder, closes context to finalize video, and attaches media.
 */
async function saveCucumberMedia(world, scenario) {
  ensureReportMediaDirs();
  const isPassed = String(scenario.result?.status || '').toUpperCase() === 'PASSED';
  const key = isPassed ? 'Passed' : 'Failed';
  const screenshotDir = REPORT_MEDIA_DIRS[`screenshot${key}`];
  const videoDir = REPORT_MEDIA_DIRS[`videos${key}`];
  const deviceScreenshotDir = DEVICE_MEDIA_DIRS[`screenshot${key}`];
  const deviceVideoDir = DEVICE_MEDIA_DIRS[`videos${key}`];

  const baseName = buildMediaBaseName(`bdd_${world.browserName || 'chromium'}`, scenario.pickle?.name);
  const screenshotFile = `${baseName}.png`;
  const videoFile = `${baseName}.webm`;
  const screenshotPath = path.join(screenshotDir, screenshotFile);
  const videoPath = path.join(videoDir, videoFile);

  const video = world.page?.video();

  if (world.page) {
    try {
      const screenshot = await world.page.screenshot({ path: screenshotPath, fullPage: true });
      const deviceShot = mirrorToDeviceFolder(screenshotPath, deviceScreenshotDir, screenshotFile);
      await world.attach(screenshot, 'image/png');
      if (deviceShot) {
        await world.attach(`Screenshot saved (device): ${deviceShot}`, 'text/plain');
      }
    } catch {
      // Ignore screenshot errors if page crashed before After hook.
    }
  }

  await world.context?.close();

  if (video) {
    try {
      await video.saveAs(videoPath);
      await video.delete().catch(() => {});
      const deviceVideo = mirrorToDeviceFolder(videoPath, deviceVideoDir, videoFile);
      const videoInfo = deviceVideo
        ? `Video (project): ${path.relative(REPORTS_DIR, videoPath)} | Video (device): ${deviceVideo}`
        : `Video (project): ${path.relative(REPORTS_DIR, videoPath)}`;
      await world.attach(videoInfo, 'text/plain');
    } catch {
      // Ignore if video recording was not produced.
    }
  }
}

/**
 * Copies Playwright test screenshot & video attachments into both project reports/
 * and the user's device folder under screenshot/{passed,failed} and videos/{passed,failed}.
 */
function savePlaywrightTestMedia(test, result) {
  ensureReportMediaDirs();
  const isPassed = result.status === 'passed';
  const key = isPassed ? 'Passed' : 'Failed';
  const screenshotDir = REPORT_MEDIA_DIRS[`screenshot${key}`];
  const videoDir = REPORT_MEDIA_DIRS[`videos${key}`];
  const deviceScreenshotDir = DEVICE_MEDIA_DIRS[`screenshot${key}`];
  const deviceVideoDir = DEVICE_MEDIA_DIRS[`videos${key}`];

  const projectName = test.parent?.project()?.name || 'chromium';
  const baseName = buildMediaBaseName(`pom_${projectName}`, test.title);

  let screenshotIndex = 0;
  let videoIndex = 0;
  for (const attachment of result.attachments || []) {
    if (!attachment.path || !fs.existsSync(attachment.path)) continue;
    if (attachment.name === 'screenshot') {
      const suffix = screenshotIndex === 0 ? '' : `_${screenshotIndex}`;
      screenshotIndex += 1;
      const fileName = `${baseName}${suffix}.png`;
      const projectPath = path.join(screenshotDir, fileName);
      fs.copyFileSync(attachment.path, projectPath);
      mirrorToDeviceFolder(projectPath, deviceScreenshotDir, fileName);
    } else if (attachment.name === 'video') {
      const suffix = videoIndex === 0 ? '' : `_${videoIndex}`;
      videoIndex += 1;
      const fileName = `${baseName}${suffix}.webm`;
      const projectPath = path.join(videoDir, fileName);
      fs.copyFileSync(attachment.path, projectPath);
      mirrorToDeviceFolder(projectPath, deviceVideoDir, fileName);
    }
  }
}

module.exports = {
  BROWSER_ENGINES,
  ensureReportMediaDirs,
  buildMediaBaseName,
  resolveBrowserName,
  launchBrowserContext,
  saveCucumberMedia,
  savePlaywrightTestMedia,
};
