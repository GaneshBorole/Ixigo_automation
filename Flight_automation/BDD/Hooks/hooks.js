import fs from 'node:fs';
import path from 'node:path';
import {
    BeforeAll,
    AfterAll,
    Before,
    After,
    Status,
    setDefaultTimeout,
    setWorldConstructor,
    World,
} from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import {
    launchBrowser,
    createBrowserContext,
    closeBrowser,
    resolveBrowserName,
} from '../../utils/browserUtils.js';
import { GroupBookingPageAction } from '../../tests/PageAction/GroupBookingPageAction.js';
import { SpecialFarePageAction } from '../../tests/PageAction/SpecialFarePageAction.js';
import { FlightTrackerPageAction } from '../../tests/PageAction/FlightTrackerPageAction.js';
import { PlanTripPageAction } from '../../tests/PageAction/PlanTripPageAction.js';
import { OffersPageAction } from '../../tests/PageAction/OffersPageAction.js';

setDefaultTimeout(90 * 1000);

// Step A: Automatically create separate folders for passed & failed files
const folders = [
    'reports/screenshots/passed',
    'reports/screenshots/failed',
    'reports/videos/passed',
    'reports/videos/failed',
    'reports/videos/temp',
];
folders.forEach((folder) => fs.mkdirSync(path.resolve(folder), { recursive: true }));

// Helper to clean scenario names for valid Windows filenames
const sanitizeFileName = (name) =>
    name.replace(/[^a-zA-Z0-9_-]/g, '_').replace(/_+/g, '_').slice(0, 80);

class CustomWorld extends World {
    constructor(options) {
        super(options);
        this.browser = null;
        this.browserName = resolveBrowserName(options?.parameters?.browser);
        this.context = null;
        this.page = null;
        this.newTab = null;
        this.pageErrors = [];
        this.groupBooking = null;
        this.specialFare = null;
        this.flightTracker = null;
        this.planTrip = null;
        this.offers = null;
        this.expect = expect;
    }

    async initContext({ isMobile = false, viewport } = {}) {
        if (this.context) {
            await this.context.close();
        }
        this.context = await createBrowserContext(this.browser, this.browserName, { isMobile, viewport });
        this.page = await this.context.newPage();
        this.pageErrors = [];
        this.groupBooking = new GroupBookingPageAction(this.page, expect);
        this.specialFare = new SpecialFarePageAction(this.page, expect);
        this.flightTracker = new FlightTrackerPageAction(this.page, expect);
        this.planTrip = new PlanTripPageAction(this.page, expect);
        this.offers = new OffersPageAction(this.page, expect);
    }

    async closeContext() {
        if (this.context) {
            await this.context.close();
            this.context = null;
            this.page = null;
            this.newTab = null;
            this.groupBooking = null;
            this.specialFare = null;
            this.flightTracker = null;
            this.planTrip = null;
            this.offers = null;
        }
    }
}

setWorldConstructor(CustomWorld);

let sharedBrowser;
let activeBrowserName;

BeforeAll(async function () {
    const profileBrowser = ['chromium', 'firefox', 'webkit', 'chrome', 'msedge'].find((b) =>
        process.argv.includes(b)
    );
    activeBrowserName = resolveBrowserName(this.parameters?.browser || profileBrowser);
    const headed =
        this.parameters?.headed === true ||
        process.argv.includes('headed') ||
        process.argv.includes('--headed') ||
        process.env.HEADED === 'true';
    sharedBrowser = await launchBrowser(activeBrowserName, { headed });
});

Before(async function (scenario) {
    this.browser = sharedBrowser;
    this.browserName = activeBrowserName;
    const isMobile =
        scenario.pickle.tags.some((t) => t.name === '@mobile' || t.name === '@Functionaltc_08') ||
        scenario.pickle.name.toLowerCase().includes('mobile');
    await this.initContext({ isMobile });
});

After(async function (scenario) {
    const isFailed = scenario.result?.status === Status.FAILED;
    const statusFolder = isFailed ? 'failed' : 'passed';
    const safeName = sanitizeFileName(scenario.pickle.name);
    const timestamp = Date.now();
    const fileName = `${this.browserName}_${safeName}_${timestamp}`;

    let videoObj = null;

    // 1. Save Screenshot (for BOTH passed and failed scenarios)
    if (this.page) {
        videoObj = this.page.video();
        const screenshotPath = path.resolve(`reports/screenshots/${statusFolder}/${fileName}.png`);
        const screenshot = await this.page.screenshot({ path: screenshotPath, fullPage: true }).catch(() => null);
        if (screenshot) {
            this.attach(screenshot, 'image/png');
        }
    }

    // 2. Close Context (Required so Playwright finishes writing the video file)
    await this.closeContext();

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
