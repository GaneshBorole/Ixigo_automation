import fs from 'node:fs';
import path from 'node:path';
import {
  BeforeAll,
  AfterAll,
  Before,
  After,
  Status,
  setDefaultTimeout,
} from '@cucumber/cucumber';
import {
  launchBrowser,
  createBrowserContext,
  closeBrowser,
  resolveBrowserName,
} from '../../utils/browser.Utils.js';
import { HotelSearchPageAction } from '../../tests/PageAction/HotelSearchPageAction.js';
import { RoomsAndGuestsPageAction } from '../../tests/PageAction/RoomsAndGuestsPageAction.js';
import { HotelFiltersPageAction } from '../../tests/PageAction/HotelFiltersPageAction.js';
import { HotelSortPageAction } from '../../tests/PageAction/HotelSortPageAction.js';
import { PropertyPageAction } from '../../tests/PageAction/PropertyPageAction.js';

setDefaultTimeout(90 * 1000);

// Create separate folders for passed & failed screenshots and videos
const folders = [
  'reports/screenshots/passed',
  'reports/screenshots/failed',
  'reports/videos/passed',
  'reports/videos/failed',
  'reports/videos/temp',
];
folders.forEach((folder) => fs.mkdirSync(path.resolve(folder), { recursive: true }));

// Clean scenario names so they are valid Windows filenames
const sanitizeFileName = (name) =>
  name.replace(/[^a-zA-Z0-9_-]/g, '_').replace(/_+/g, '_').slice(0, 80);

let sharedBrowser;
let activeBrowserName;

BeforeAll(async function () {
  const profileBrowser = ['chromium', 'firefox', 'webkit'].find((b) =>
    process.argv.includes(b)
  );
  activeBrowserName = resolveBrowserName(this.parameters?.browser || profileBrowser);
  const headed =
    this.parameters?.headed === true ||
    process.argv.includes('headed') ||
    process.argv.includes('--headed') ||
    process.env.HEADED === 'true' ||
    process.env.HEADLESS === 'false';
  sharedBrowser = await launchBrowser(activeBrowserName, { headed });
});

Before(async function () {
  this.browser = sharedBrowser;
  this.browserName = activeBrowserName;
  this.context = await createBrowserContext(this.browser);
  this.page = await this.context.newPage();
  this.page.setDefaultTimeout(15000);
  this.page.setDefaultNavigationTimeout(45000);

  this.hotelPage = new HotelSearchPageAction(this.page);
  this.roomsPage = new RoomsAndGuestsPageAction(this.page);
  this.filtersPage = new HotelFiltersPageAction(this.page);
  this.sortPage = new HotelSortPageAction(this.page);
  this.propertyPage = new PropertyPageAction(this.page);
});

After(async function (scenario) {
  const isFailed = scenario.result?.status === Status.FAILED;
  const statusFolder = isFailed ? 'failed' : 'passed';
  const safeName = sanitizeFileName(scenario.pickle.name);
  const timestamp = Date.now();
  const fileName = `${this.browserName}_${safeName}_${timestamp}`;

  const activePage =
    this.sortPage?.page ||
    this.filtersPage?.page ||
    this.propertyPage?.page ||
    this.roomsPage?.page ||
    this.hotelPage?.page ||
    this.page;

  let videoObj = null;

  // 1. Save Screenshot (for BOTH passed and failed scenarios)
  if (activePage) {
    videoObj = activePage.video();
    const screenshotPath = path.resolve(`reports/screenshots/${statusFolder}/${fileName}.png`);
    const screenshot = await activePage
      .screenshot({ path: screenshotPath, fullPage: true })
      .catch(() => null);
    if (screenshot) {
      this.attach(screenshot, 'image/png');
    }
  }

  // 2. Close Context (Required so Playwright finishes writing the video file)
  await this.context?.close().catch(() => {});

  // 3. Move Video to separate passed/failed folder & attach to HTML report
  if (videoObj) {
    try {
      const tempVideoPath = await videoObj.path();
      const finalVideoPath = path.resolve(`reports/videos/${statusFolder}/${fileName}.webm`);
      if (fs.existsSync(tempVideoPath)) {
        fs.renameSync(tempVideoPath, finalVideoPath);
        const videoBuffer = fs.readFileSync(finalVideoPath);
        this.attach(videoBuffer, 'video/webm');
      }
    } catch {
      // Skip if no video was recorded
    }
  }
});

AfterAll(async function () {
  await closeBrowser(sharedBrowser);
});
