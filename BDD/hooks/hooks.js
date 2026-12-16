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

// Flights Page Actions
import { GroupBookingPageAction } from '../pages/flights/PageAction/GroupBookingPageAction.js';
import { SpecialFarePageAction } from '../pages/flights/PageAction/SpecialFarePageAction.js';
import { FlightTrackerPageAction } from '../pages/flights/PageAction/FlightTrackerPageAction.js';
import { PlanTripPageAction } from '../pages/flights/PageAction/PlanTripPageAction.js';
import { OffersPageAction } from '../pages/flights/PageAction/OffersPageAction.js';
import { FlightSearchPageActions } from '../pages/flights/PageAction/FlightSearchPageActions.js';

// Hotels Page Actions
import { HotelSearchPageAction } from '../pages/hotels/PageAction/HotelSearchPageAction.js';
import { RoomsAndGuestsPageAction } from '../pages/hotels/PageAction/RoomsAndGuestsPageAction.js';
import { HotelFiltersPageAction } from '../pages/hotels/PageAction/HotelFiltersPageAction.js';
import { HotelSortPageAction } from '../pages/hotels/PageAction/HotelSortPageAction.js';
import { PropertyPageAction } from '../pages/hotels/PageAction/PropertyPageAction.js';

// Trains Page Actions
import { PageActionTrain } from '../pages/trains/PageAction/PageActionTrain.js';
import { PageActionPnr } from '../pages/trains/PageAction/PageActionPnr.js';
import { PageActionRunStatus } from '../pages/trains/PageAction/PageActionRunStatus.js';
import { PageActionSeatAvail } from '../pages/trains/PageAction/PageActionSeatAvail.js';
import { PageActionTrainByName } from '../pages/trains/PageAction/PageActionTrainByName.js';
import { PageActionTrain as AkashPageActionTrain } from '../pages/trains/PageAction/AkashPageActionTrain.js';
import { PageActionTrainByName as AkashPageActionTrainByName } from '../pages/trains/PageAction/AkashPageActionTrainByName.js';
import { PageActionSeatAvailability as AkashPageActionSeatAvailability } from '../pages/trains/PageAction/AkashPageActionSeatAvailability.js';
import { PageActionPNRStatus as AkashPageActionPNRStatus } from '../pages/trains/PageAction/AkashPageActionPNRStatus.js';
import { PageActionTrainDate as AkashPageActionTrainDate } from '../pages/trains/PageAction/AkashPageActionTrainDate.js';

// Buses Page Actions
import { BusSearchPageAction } from '../pages/buses/PageAction/pageaction.js';
import { BusFiltersPageAction } from '../pages/buses/PageAction/busFiltersPageAction.js';
import { BusDiscoveryPageAction } from '../pages/buses/PageAction/busDiscoveryPageAction.js';
import { BusResultsPageAction } from '../pages/buses/PageAction/busResultsPageAction.js';
import { BusBookingPageAction } from '../pages/buses/PageAction/busBookingPageAction.js';

setDefaultTimeout(90 * 1000);

const SCREENSHOT_DIR = path.resolve('reports/screenshots');
fs.mkdirSync(path.join(SCREENSHOT_DIR, 'passed'), { recursive: true });
fs.mkdirSync(path.join(SCREENSHOT_DIR, 'failed'), { recursive: true });

class CustomWorld extends World {
    constructor(options) {
        super(options);
        this.browser = null;
        this.browserName = resolveBrowserName(options?.parameters?.browser);
        this.context = null;
        this.page = null;
        this.newTab = null;
        this.pageErrors = [];
        this.expect = expect;

        // Flights actions
        this.groupBooking = null;
        this.specialFare = null;
        this.flightTracker = null;
        this.planTrip = null;
        this.offers = null;

        // Hotels actions
        this.hotelPage = null;
        this.roomsPage = null;
        this.filtersPage = null;
        this.sortPage = null;
        this.propertyPage = null;

        // Trains actions
        this.trainAction = null;
        this.pnrAction = null;
        this.runAction = null;
        this.seatAvailAction = null;
        this.trainByNameAction = null;

        // Buses actions
        this.busAction = null;
        this.busFiltersAction = null;
        this.busDiscoveryAction = null;
        this.busResultsAction = null;
        this.busBookingAction = null;

        // Flight2 & Akash Train actions / state
        this.flightSearchPage = null;
        this.activeGroupPage = null;
        this.dataRowIndex = null;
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

    async initContext({ isMobile = false, viewport } = {}) {
        if (this.context) {
            await this.context.close();
        }
        this.context = await createBrowserContext(this.browser, this.browserName, { isMobile, viewport });
        this.page = await this.context.newPage();
        this.pageErrors = [];

        // Initialize Flights
        this.groupBooking = new GroupBookingPageAction(this.page, expect);
        this.specialFare = new SpecialFarePageAction(this.page, expect);
        this.flightTracker = new FlightTrackerPageAction(this.page, expect);
        this.planTrip = new PlanTripPageAction(this.page, expect);
        this.offers = new OffersPageAction(this.page, expect);

        // Initialize Hotels
        this.hotelPage = new HotelSearchPageAction(this.page);
        this.roomsPage = new RoomsAndGuestsPageAction(this.page);
        this.filtersPage = new HotelFiltersPageAction(this.page);
        this.sortPage = new HotelSortPageAction(this.page);
        this.propertyPage = new PropertyPageAction(this.page);

        // Initialize Trains
        this.trainAction = new PageActionTrain(this.page);
        this.pnrAction = new PageActionPnr(this.page);
        this.runAction = new PageActionRunStatus(this.page);
        this.seatAvailAction = new PageActionSeatAvail(this.page);
        this.trainByNameAction = new PageActionTrainByName(this.page);

        // Initialize Buses
        this.busAction = new BusSearchPageAction(this.page);
        this.busFiltersAction = new BusFiltersPageAction(this.page);
        this.busDiscoveryAction = new BusDiscoveryPageAction(this.page);
        this.busResultsAction = new BusResultsPageAction(this.page);
        this.busBookingAction = new BusBookingPageAction(this.page);

        // Initialize Flight2 & Akash Train actions
        this.flightSearchPage = new FlightSearchPageActions(this.page, expect);
        this.activeGroupPage = null;
        this.dataRowIndex = null;
        this.trainActions = new AkashPageActionTrain(this.page);
        this.trainByNameActions = new AkashPageActionTrainByName(this.page);
        this.seatAvailActions = new AkashPageActionSeatAvailability(this.page);
        this.pnrActions = new AkashPageActionPNRStatus(this.page);
        this.trainDateActions = new AkashPageActionTrainDate(this.page);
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

    async closeContext() {
        if (this.context) {
            await this.context.close().catch(() => {});
            this.context = null;
            this.page = null;
            this.newTab = null;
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
    const safeName = (scenario.pickle?.name || 'scenario')
        .replace(/[^a-zA-Z0-9_-]/g, '_')
        .replace(/_+/g, '_')
        .slice(0, 80);

    const activePage =
        (this.activeGroupPage && !this.activeGroupPage.isClosed() ? this.activeGroupPage : null) ||
        this.sortPage?.page ||
        this.filtersPage?.page ||
        this.propertyPage?.page ||
        this.roomsPage?.page ||
        this.hotelPage?.page ||
        this.page;

    if (activePage) {
        const screenshotPath = path.join(
            SCREENSHOT_DIR,
            statusFolder,
            `${this.browserName}_${safeName}_${Date.now()}.png`
        );
        const screenshot = await activePage
            .screenshot({ path: screenshotPath, fullPage: true })
            .catch(() => null);
        if (screenshot && isFailed) {
            this.attach(screenshot, 'image/png');
        }
    }
    await this.closeContext();
});

AfterAll(async function () {
    await closeBrowser(sharedBrowser);
});
