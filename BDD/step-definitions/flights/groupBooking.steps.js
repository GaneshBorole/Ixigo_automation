import { Given, When, Then } from '@cucumber/cucumber';
import { readJsonData, readExcelSheet, readExcelConfig } from '../../../utils/dataReader.js';

const But = Then;

/**
 * Validate a list of source-parameter test rows against the Group Booking page.
 * @param {Array<{caseType: string, source: string, expectedTitle: string}>} cases
 */
async function validateSourceParameterCases(world, cases) {
    for (const row of cases) {
        await world.groupBooking.openGroupBookingWithSource(row.source);
        await world.expect(world.groupBooking.pageBody).toBeVisible();
        const bodyText = await world.groupBooking.pageBody.innerText();
        world.expect(bodyText.trim().length, `Empty body for ${row.caseType}: ${row.source}`).toBeGreaterThan(0);
        await world.expect(world.page).not.toHaveTitle(/500|404|Error/i);
        if (row.expectedTitle) {
            await world.expect(world.page).toHaveTitle(row.expectedTitle);
        }
    }
}

Given('the user is on the ixigo Flights page', async function () {
    await this.groupBooking.openFlightsPage();
});

Given('the user opens the Group Booking page directly', async function () {
    await this.groupBooking.launchbrowserandgotourl(this.groupBooking.groupBookingUrl);
});

Given('the user opens the ixigo Flights page using mobile viewport from JSON test data', async function () {
    const { mobileViewport } = readJsonData('groupBookingData.json');
    await this.page.setViewportSize({ width: mobileViewport.width, height: mobileViewport.height });
    await this.groupBooking.openFlightsPage();
});

Given('the Group Booking link is visible', async function () {
    await this.groupBooking.ensureGroupBookingLinkVisible();
});

When('the user clicks on the Group Booking link', async function () {
    await this.groupBooking.clickGroupBooking();
});

When('the user monitors page errors and clicks on the Group Booking link', async function () {
    this.pageErrors = [];
    this.page.on('pageerror', (error) => {
        if (
            this.page.url().includes('/support/group') &&
            !error.message.includes('challenges.cloudflare.com')
        ) {
            this.pageErrors.push(error.message);
        }
    });
    await this.groupBooking.clickGroupBooking();
});

When('the user navigates back in the browser', async function () {
    await this.page.goBack({ waitUntil: 'domcontentloaded' });
});

When('the user clicks on the ixigo logo', async function () {
    await this.groupBooking.clickIxigoLogo();
});

When('the user Ctrl + Clicks on the Group Booking link', async function () {
    this.newTab = await this.groupBooking.ctrlClickGroupBooking(this.context);
});

When('the user taps on the Group Booking link in mobile view', async function () {
    await this.groupBooking.openMobileMenuAndTapGroupBooking();
});

When('the user validates all source parameters from Excel sheet {string}', async function (sheetName) {
    const cases = readExcelSheet(sheetName, 'groupBookingData.xlsx');
    this.expect(cases.length).toBeGreaterThan(0);
    await validateSourceParameterCases(this, cases);
});

When('the user validates all source parameters from JSON test data', async function () {
    const { sourceTestCases } = readJsonData('groupBookingData.json');
    this.expect(sourceTestCases.length).toBeGreaterThan(0);
    await validateSourceParameterCases(this, sourceTestCases);
});

When('the user goes offline and attempts to open Group Booking', async function () {
    await this.context.setOffline(true);
    this.offlineNavigationFailed = false;
    try {
        await Promise.all([
            this.page.waitForURL(/support\/group/, { timeout: 4000 }),
            this.groupBooking.groupBookingLink.evaluate((el) => {
                el.removeAttribute('target');
                el.click();
            }),
        ]);
    } catch (error) {
        this.offlineNavigationFailed = true;
    }
});

When('the user goes back online and reloads the Flights page', async function () {
    await this.context.setOffline(false);
    await this.groupBooking.openFlightsPage();
});

Then('the Group Booking link should match the source parameter from JSON test data', async function () {
    const { expected } = readJsonData('groupBookingData.json');
    await this.groupBooking.ensureGroupBookingLinkVisible();
    await this.expect(this.groupBooking.groupBookingLink).toHaveAttribute(
        'href',
        new RegExp(`rocket\\.ixigo\\.com\\/group\\/index\\.html\\?${expected.sourceParam}`)
    );
});

Then('the user should be navigated to the Group Booking URL', async function () {
    const { expected } = readJsonData('groupBookingData.json');
    await this.expect(this.page).toHaveURL(new RegExp(expected.groupBookingUrlRegex));
});

Then('the Group Booking page title should match the expected title from Excel test data', async function () {
    const config = readExcelConfig('groupBookingData.xlsx');
    await this.expect(this.page).toHaveTitle(config.expectedTitle);
});

Then('the Group Booking page should have no broken images, no horizontal overflow, and no page errors', async function () {
    await this.groupBooking.verifyPageHealthAndLayout();
    this.expect(this.pageErrors).toEqual([]);
});

Then('the Group Booking page should have no broken images or horizontal overflow', async function () {
    await this.groupBooking.verifyPageHealthAndLayout();
});

Then('the user should return to the Flights page with the Search button visible', async function () {
    const { expected } = readJsonData('groupBookingData.json');
    await this.expect(this.page).toHaveURL(new RegExp(expected.flightsUrlRegex));
    await this.expect(this.groupBooking.searchFormBtn).toBeVisible();
});

Then('the user should be redirected to the ixigo home page', async function () {
    const { expected } = readJsonData('groupBookingData.json');
    await this.expect(this.page).toHaveURL(new RegExp(expected.homeUrlRegex));
});

Then('the Group Booking page should open in a new tab while Flights stays open in the original tab', async function () {
    const { expected } = readJsonData('groupBookingData.json');
    await this.expect(this.newTab).toHaveURL(new RegExp(expected.groupBookingUrlRegex));
    await this.expect(this.page).toHaveURL(new RegExp(expected.flightsUrlRegex));
});

But('the navigation should fail while offline', async function () {
    this.expect(this.offlineNavigationFailed).toBe(true);
});

Then('opening Group Booking for each source in the data table should show title {string}:', async function (expectedTitle, dataTable) {
    for (const row of dataTable.hashes()) {
        await this.groupBooking.openGroupBookingWithSource(row.source);
        await this.expect(this.page).toHaveTitle(expectedTitle);
        await this.expect(this.groupBooking.pageBody).toBeVisible();
    }
});

Then('the Group Booking page should load cleanly for all mobile viewports in the data table:', async function (dataTable) {
    for (const row of dataTable.hashes()) {
        await this.page.setViewportSize({ width: Number(row.width), height: Number(row.height) });
        await this.groupBooking.launchbrowserandgotourl(this.groupBooking.groupBookingUrl);
        await this.groupBooking.verifyPageHealthAndLayout();
    }
});

When('the user opens Group Booking with invalid source parameters from the data table:', async function (dataTable) {
    this.invalidSourceResults = [];
    for (const row of dataTable.hashes()) {
        await this.groupBooking.openGroupBookingWithSource(row.invalidSource);
        const bodyText = await this.groupBooking.pageBody.innerText();
        const title = await this.page.title();
        this.invalidSourceResults.push({
            caseType: row.caseType,
            invalidSource: row.invalidSource,
            bodyLength: bodyText.trim().length,
            title,
        });
    }
});

But('every invalid source entry should still load rendered content without server errors', async function () {
    this.expect(this.invalidSourceResults.length).toBeGreaterThan(0);
    for (const result of this.invalidSourceResults) {
        this.expect(result.bodyLength, `Empty body for ${result.caseType}: ${result.invalidSource}`).toBeGreaterThan(0);
        this.expect(result.title).not.toMatch(/500|404|Error/i);
    }
});

Then('when the user goes back online, reloads the Flights page, and clicks on the Group Booking link, the user should be navigated to the Group Booking URL', async function () {
    const { expected } = readJsonData('groupBookingData.json');
    await this.context.setOffline(false);
    await this.groupBooking.openFlightsPage();
    await this.groupBooking.clickGroupBooking();
    await this.expect(this.page).toHaveURL(new RegExp(expected.groupBookingUrlRegex));
});
