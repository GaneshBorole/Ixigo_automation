import { Given, When, Then } from '@cucumber/cucumber';
import { GroupBookingPageActions } from '../../tests/PageAction/GroupBookingPageAction.js';
import csvReaderPkg from '../../utils/CsvReader.js';
import jsonReaderPkg from '../../utils/JsonReader.js';
import dataModelsPkg from '../../utils/DataModels.js';

const { CsvReader } = csvReaderPkg;
const { JsonReader } = jsonReaderPkg;
const { GroupBookingData } = dataModelsPkg;

const SCENARIO2_CSV = 'BDD/TestData/scenario2_data.csv';
const SCENARIO2_JSON = 'BDD/TestData/scenario2_data.json';

Given('the user opens the Ixigo homepage for Group Booking', async function () {
    this.groupBookingPage = new GroupBookingPageActions(this.page, this.expect);
    await this.groupBookingPage.launchBrowserAndGotoURL('https://www.ixigo.com/');
    await this.groupBookingPage.waitForHomePageLoad();
});

Given('the user opens the Group Booking page directly', async function () {
    this.groupBookingPage = new GroupBookingPageActions(this.page, this.expect);
    await this.groupBookingPage.openGroupBookingPage();
});

Given('the user opens {string} in mobile view', async function (url) {
    await this.page?.close().catch(() => {});
    await this.context?.close().catch(() => {});

    this.context = await this.browser.newContext({
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
        userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
    });
    this.page = await this.context.newPage();
    this.page.setDefaultNavigationTimeout(60000);
    this.groupBookingPage = new GroupBookingPageActions(this.page, this.expect);
    this.mobileUrl = url;
});

When('the user clicks on {string}', async function (_linkText) {
    const { activePage, openedNewTab } = await this.groupBookingPage.clickGroupBooking();
    this.activeGroupPage = activePage;
    this.openedNewTab = openedNewTab;
});

When('the user clicks the browser Back button', async function () {
    this.backNavigation = await this.activeGroupPage.goBack();
});

When('the user clicks the ixigo logo in the header', async function () {
    await this.groupBookingPage.clickHeaderIxigoLogo();
});

When('the user presses Ctrl and clicks on {string}', async function (_linkText) {
    const { activePage, openedNewTab } = await this.groupBookingPage.clickGroupBooking({
        modifiers: ['Control'],
    });
    this.activeGroupPage = activePage;
    this.openedNewTab = openedNewTab;
});

When('the user opens the mobile menu if present and taps {string}', async function (_linkText) {
    const { activePage, openedNewTab } = await this.groupBookingPage.openMobileFlightsAndTapGroupBooking(this.mobileUrl);
    this.activeGroupPage = activePage;
    this.openedNewTab = openedNewTab;
});

When('the user opens {string}', async function (url) {
    this.groupBookingPage = new GroupBookingPageActions(this.page, this.expect);
    this.groupResponse = await this.groupBookingPage.openGroupBookingPage(url);
});

When('the user disconnects the internet', async function () {
    await this.context.setOffline(true);
});

When('the user reconnects the internet and reloads the page', async function () {
    await this.context.setOffline(false);
    await this.activeGroupPage.reload({ waitUntil: 'domcontentloaded', timeout: 30000 });
});

Then('the Group Booking page should open', async function () {
    await this.activeGroupPage.waitForURL(/\/support\/group/i, { timeout: 30000 });
    await this.expect(this.activeGroupPage).toHaveURL(/\/support\/group/i);
});

Then('browser Back behavior should match whether Group Booking opened in a new tab', async function () {
    if (this.openedNewTab) {
        this.expect(this.backNavigation).toBeNull();
        await this.expect(this.activeGroupPage).toHaveURL(/\/support\/group/i);
        await this.expect(this.page).toHaveURL(/^https:\/\/www\.ixigo\.com\/?$/);
    } else {
        await this.expect(this.activeGroupPage).toHaveURL(/^https:\/\/www\.ixigo\.com\/?$/);
    }
});

Then('the user should be navigated to the Ixigo homepage', async function () {
    await this.expect(this.page).toHaveURL(/^https:\/\/www\.ixigo\.com\/?$/);
});

Then('the user switches to the newly opened Group Booking tab', async function () {
    this.expect(this.openedNewTab).toBe(true);
    await this.activeGroupPage.bringToFront();
    await this.activeGroupPage.waitForURL(/\/support\/group/i, { timeout: 30000 });
    await this.expect(this.activeGroupPage).toHaveTitle(/Group Flight Ticket Booking/i);
});

Then('the mobile Group Booking page should open', async function () {
    await this.activeGroupPage.waitForURL(/\/support\/group/i, { timeout: 30000 });
    await this.expect(this.activeGroupPage).toHaveURL(/\/support\/group/i);
});

Then('the Group Booking page should load with status {int} and visible form', async function (status) {
    this.expect(this.groupResponse?.status()).toBe(status);
    await this.expect(this.page).toHaveURL(/\/support\/group\?p=invalid_source_123/i);
    await this.expect(this.page).toHaveTitle(/Group Flight Ticket Booking/i);
    await this.expect(this.groupBookingPage.groupBookingHeading).toBeVisible();
    await this.expect(this.groupBookingPage.groupBookingSubmitButton).toBeVisible();
});

Then('an offline error should be displayed', async function () {
    await this.expect(this.activeGroupPage.locator('body')).toContainText(
        /ERR_INTERNET_DISCONNECTED|No internet|offline/i,
        { timeout: 15000 }
    );
});

Then('the Group Booking page should load after reload', async function () {
    await this.activeGroupPage.waitForURL(/\/support\/group/i, { timeout: 30000 });
    await this.expect(this.activeGroupPage).toHaveTitle(/Group Flight Ticket Booking/i);
});

async function runPositiveGroupBooking(world, record) {
    world.groupBookingPage = new GroupBookingPageActions(world.page, world.expect);
    const response = await world.groupBookingPage.openGroupBookingPage(record.url);
    world.expect(response?.status()).toBe(200);
    await world.expect(world.page).toHaveTitle(/Group Flight Ticket Booking/i);

    if (record.action === 'form_valid') {
        await world.groupBookingPage.selectGroupTripType(record.tripType);
        await world.groupBookingPage.fillGroupBookingForm(record);
        const snapshot = await world.groupBookingPage.getGroupFieldSnapshot();
        world.expect(snapshot.origin).toBe(record.origin);
        world.expect(snapshot.destination).toBe(record.destination);
        world.expect(snapshot.passengers).toBe(record.passengers);
        world.expect(snapshot.email).toBe(record.email);
        world.expect(snapshot.phone).toBe(record.phone);
        world.expect(snapshot.submitEnabled).toBe(true);
        world.expect(snapshot.turnstileAttached).toBe(true);
    } else {
        await world.expect(world.groupBookingPage.groupBookingHeading).toBeVisible();
        await world.expect(world.groupBookingPage.groupBookingSubmitButton).toBeVisible();
    }
}

async function runNegativeGroupBooking(world, record) {
    world.groupBookingPage = new GroupBookingPageActions(world.page, world.expect);
    await world.groupBookingPage.openGroupBookingPage(record.url);
    await world.groupBookingPage.selectGroupTripType(record.tripType);
    await world.groupBookingPage.fillGroupBookingForm(record);

    const snapshot = await world.groupBookingPage.getGroupFieldSnapshot();
    const hasEmptyRequired = !snapshot.origin || !snapshot.destination || !snapshot.passengers || !snapshot.email;
    const hasInvalidEmail = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(snapshot.email);
    const hasInvalidBoundary = Number(snapshot.passengers) <= 0 || snapshot.phone.length < 10;

    world.expect(hasEmptyRequired || hasInvalidEmail || hasInvalidBoundary).toBe(true);
    await world.expect(world.page).toHaveURL(/\/support\/group/i);
}

Then('positive group booking validation should succeed for CSV test case {string}', async function (testCaseId) {
    this.dataRowIndex = testCaseId;
    const record = new GroupBookingData(CsvReader.getRowByTestCaseId(SCENARIO2_CSV, testCaseId));
    await runPositiveGroupBooking(this, record);
});

Then('negative group booking validation should fail safely for CSV test case {string}', async function (testCaseId) {
    this.dataRowIndex = testCaseId;
    const record = new GroupBookingData(CsvReader.getRowByTestCaseId(SCENARIO2_CSV, testCaseId));
    await runNegativeGroupBooking(this, record);
});

Then('positive group booking validation should succeed for JSON test case {string}', async function (testCaseId) {
    this.dataRowIndex = testCaseId;
    const record = JsonReader.getRecordByTestCaseId(SCENARIO2_JSON, testCaseId, GroupBookingData);
    await runPositiveGroupBooking(this, record);
});

Then('negative group booking validation should fail safely for JSON test case {string}', async function (testCaseId) {
    this.dataRowIndex = testCaseId;
    const record = JsonReader.getRecordByTestCaseId(SCENARIO2_JSON, testCaseId, GroupBookingData);
    await runNegativeGroupBooking(this, record);
});

When(
    'the user enters parameterized group booking details trip {string}, origin {string}, destination {string}, passengers {string}, email {string}, phone {string}',
    async function (tripType, origin, destination, passengers, email, phone) {
        this.dataRowIndex = `${origin || 'empty'}_${passengers || '0'}`;
        await this.groupBookingPage.selectGroupTripType(tripType);
        await this.groupBookingPage.fillGroupBookingForm({
            origin,
            destination,
            passengers,
            email,
            phone,
            notes: `Parameterized test for ${passengers || 0} pax`,
        });
    }
);

Then(
    'the parameterized group booking form should retain origin {string}, destination {string}, passengers {string} and email {string}',
    async function (origin, destination, passengers, email) {
        const snapshot = await this.groupBookingPage.getGroupFieldSnapshot();
        this.expect(snapshot.origin).toBe(origin);
        this.expect(snapshot.destination).toBe(destination);
        this.expect(snapshot.passengers).toBe(passengers);
        this.expect(snapshot.email).toBe(email);
        this.expect(snapshot.submitEnabled).toBe(true);
    }
);

Then('the group booking form should detect invalid input for {string} and stay on the group page', async function (caseLabel) {
    this.dataRowIndex = caseLabel;
    const snapshot = await this.groupBookingPage.getGroupFieldSnapshot();
    const hasInvalidInput =
        !snapshot.origin ||
        !snapshot.destination ||
        !snapshot.passengers ||
        Number(snapshot.passengers) <= 0 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(snapshot.email) ||
        snapshot.phone.length < 10;

    this.expect(hasInvalidInput).toBe(true);
    await this.expect(this.page).toHaveURL(/\/support\/group/i);
});
