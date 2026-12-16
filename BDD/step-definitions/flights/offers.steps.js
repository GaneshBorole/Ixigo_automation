import { Given, When, Then } from '@cucumber/cucumber';
import { readJsonData, readExcelSheet, readExcelConfig } from '../../../utils/dataReader.js';

const But = Then;

Given('the user is on the ixigo Offers page', async function () {
    await this.offers.openOffersPage();
});

When('the user clicks the Home breadcrumb on the Offers page', async function () {
    await this.offers.clickHomeBreadcrumb();
});

When('the user clicks the Flight Booking footer link on the Offers page', async function () {
    await this.offers.clickFlightBookingFooterLink();
});

When('the user opens invalid offer slugs from the data table:', async function (dataTable) {
    this.invalidOfferResults = [];
    for (const row of dataTable.hashes()) {
        await this.offers.openInvalidOfferSlug(row.invalidSlug);
        const bodyText = await this.offers.pageBody.innerText();
        const title = await this.page.title();
        this.invalidOfferResults.push({
            slug: row.invalidSlug,
            url: this.page.url(),
            bodyLength: bodyText.trim().length,
            title,
        });
    }
});

Then('the Offers page title should match the expected title from Excel test data', async function () {
    const config = readExcelConfig('offersData.xlsx');
    await this.expect(this.page).toHaveTitle(config.offersTitle);
});

Then('the browser should return to the ixigo home page', async function () {
    const { expected } = readJsonData('offersData.json');
    await this.expect(this.page).toHaveURL(new RegExp(expected.homeUrlRegex));
});

Then('clicking each offer category tab from Excel sheet {string} should update the URL', async function (sheetName) {
    const tabs = readExcelSheet(sheetName, 'offersData.xlsx');
    this.expect(tabs.length).toBeGreaterThan(0);
    for (const row of tabs) {
        await this.offers.openOffersPage();
        await this.offers.clickCategoryTab(row.href, row.expectedUrlRegex);
        await this.expect(this.page).toHaveURL(new RegExp(row.expectedUrlRegex));
    }
});

Then('the following Offers filters from the data table should be visible:', async function (dataTable) {
    for (const row of dataTable.hashes()) {
        await this.expect(this.offers.getFilterByText(row.filterName)).toBeVisible({ timeout: 10000 });
    }
});

Then('the browser should navigate to the ixigo Flights page', async function () {
    const { expected } = readJsonData('offersData.json');
    await this.expect(this.page).toHaveURL(new RegExp(expected.flightsUrlRegex));
});

But('each invalid offer URL should redirect safely to Offers with rendered content', async function () {
    const { expected } = readJsonData('offersData.json');
    this.expect(this.invalidOfferResults.length).toBeGreaterThan(0);
    for (const result of this.invalidOfferResults) {
        this.expect(result.url).toMatch(new RegExp(expected.offersUrlRegex));
        this.expect(result.bodyLength, `Empty body for ${result.slug}`).toBeGreaterThan(0);
        this.expect(result.title).not.toMatch(/500|404|Error/i);
    }
});
