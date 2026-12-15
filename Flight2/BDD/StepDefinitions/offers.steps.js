import { Given, When, Then } from '@cucumber/cucumber';
import { OffersPageActions } from '../../tests/PageAction/OffersPageAction.js';
import csvReaderPkg from '../../utils/CsvReader.js';
import jsonReaderPkg from '../../utils/JsonReader.js';
import dataModelsPkg from '../../utils/DataModels.js';

const { CsvReader } = csvReaderPkg;
const { JsonReader } = jsonReaderPkg;
const { OffersData } = dataModelsPkg;

const SCENARIO6_CSV = 'BDD/TestData/offers_data.csv';
const SCENARIO6_JSON = 'BDD/TestData/offers_data.json';

Given('the user navigates from the Flights header to the Offers page', async function () {
    this.offersPage = new OffersPageActions(this.page, this.expect);
    await this.offersPage.openFlightsAndClickOffersHeader();
});

Given('the user opens the Offers page directly', async function () {
    this.offersPage = new OffersPageActions(this.page, this.expect);
    await this.offersPage.openOffersPage();
});

Then('the Offers page URL should contain {string} and title should be {string}', async function (urlPart, expectedTitle) {
    await this.expect(this.page).toHaveURL(new RegExp(urlPart, 'i'));
    await this.expect(this.page).toHaveTitle(expectedTitle);
});

Then('the Offers breadcrumb should be visible', async function () {
    await this.expect(this.offersPage.breadcrumbHomeLink).toBeVisible();
    await this.expect(this.offersPage.breadcrumbOffersText).toBeVisible();
});

When('the user clicks Home in the Offers breadcrumb', async function () {
    await this.offersPage.clickBreadcrumbHome();
});

Then('the browser should navigate to the Ixigo home page from Offers', async function () {
    await this.expect(this.page).toHaveURL(/^https:\/\/www\.ixigo\.com\/?$/);
});

Then('all Offers category tabs should be visible', async function () {
    await this.offersPage.verifyCategoryTabsVisible();
});

When('the user selects the {string} offers category tab', async function (tabName) {
    await this.offersPage.selectCategoryTab(tabName);
});

Then('the Offers URL should contain {string} and all offer badges should be {string}', async function (urlPart, expectedBadge) {
    await this.expect(this.page).toHaveURL(new RegExp(urlPart, 'i'));
    const badges = await this.offersPage.getOfferCategoryBadges();
    this.expect(badges.length).toBeGreaterThan(0);
    for (const badge of badges) {
        this.expect(badge).toBe(expectedBadge);
    }
});

When('the user selects Offers Journey Type {string}', async function (journeyType) {
    this.activeJourneyBtn = await this.offersPage.selectJourneyType(journeyType);
});

Then('the Offers Journey Type {string} should be active with domestic offers displayed', async function (_journeyType) {
    await this.expect(this.activeJourneyBtn).toHaveClass(/border-subbrand-500/);
    const titles = await this.offersPage.getOfferTitles();
    this.expect(titles.length).toBeGreaterThan(0);
    this.expect(titles.some(title => /\bInternational\b/i.test(title))).toBe(false);
});

Then('the Offers Journey Type {string} should be active with international offers displayed', async function (_journeyType) {
    await this.expect(this.activeJourneyBtn).toHaveClass(/border-subbrand-500/);
    await this.expect(this.offersPage.domesticFilterButton).toHaveClass(/border-secondary/);
    const titles = await this.offersPage.getOfferTitles();
    this.expect(titles.length).toBeGreaterThan(0);
    this.expect(titles.some(title => /\bDomestic\b/i.test(title))).toBe(false);
});

When('the user selects Popular Bank filter {string} on Offers', async function (bankName) {
    await this.offersPage.selectBankFilter(bankName);
});

Then('only offers matching {string} should be displayed', async function (keyword) {
    await this.expect(this.offersPage.hdfcBankCheckbox).toBeChecked();
    const titles = await this.offersPage.getOfferTitles();
    this.expect(titles.length).toBeGreaterThan(0);
    for (const title of titles) {
        this.expect(title).toMatch(new RegExp(keyword, 'i'));
    }
});

When('the user combines bank filter {string} with Journey Type {string} on Offers', async function (bankName, journeyType) {
    await this.offersPage.selectBankFilter(bankName);
    await this.offersPage.selectJourneyType(journeyType);
});

Then('the no offers found message should be visible with zero offer cards', async function () {
    await this.expect(this.offersPage.noOffersMessage).toBeVisible({ timeout: 5000 });
    this.expect(await this.offersPage.offerCardTitles.count()).toBe(0);
});

async function runPositiveOffers(world, record) {
    if (record.mode === 'category') {
        await world.offersPage.selectCategoryTab(record.categoryTab);
        await world.expect(world.page).toHaveURL(new RegExp(record.expectedUrlPart, 'i'));
        const badges = await world.offersPage.getOfferCategoryBadges();
        world.expect(badges.length).toBeGreaterThan(0);
        for (const badge of badges) {
            world.expect(badge).toBe(record.expectedBadge);
        }
        return;
    }

    await world.offersPage.selectBankFilter(record.bankName);
    const titles = await world.offersPage.getOfferTitles();
    world.expect(titles.length).toBeGreaterThan(0);
    for (const title of titles) {
        world.expect(title).toMatch(new RegExp(record.expectedKeyword, 'i'));
    }
}

async function runNegativeOffers(world, record) {
    if (record.mode === 'invalid_route') {
        await world.offersPage.openOffersUrlRaw(record.expectedUrlPart);
        await world.expect(world.page).toHaveURL(/\/offers\/?(\?.*)?$/i);
        world.expect(world.page.url()).not.toContain(record.expectedUrlPart);
        return;
    }

    if (record.mode === 'missing_bank_under_intl') {
        await world.offersPage.selectJourneyType(record.journeyType);
        const bankCount = await world.offersPage.getBankFilterCount(record.bankName);
        world.expect(bankCount).toBe(0);
        return;
    }

    await world.offersPage.selectBankFilter(record.bankName);
    await world.offersPage.selectJourneyType(record.journeyType);
    await world.expect(world.offersPage.noOffersMessage).toBeVisible({ timeout: 5000 });
    world.expect(await world.offersPage.offerCardTitles.count()).toBe(0);
}

Then('positive Offers filter flow should succeed for CSV test case {string}', async function (testCaseId) {
    this.dataRowIndex = testCaseId;
    const record = new OffersData(CsvReader.getRowByTestCaseId(SCENARIO6_CSV, testCaseId));
    await runPositiveOffers(this, record);
});

Then('negative Offers validation should handle CSV test case {string}', async function (testCaseId) {
    this.dataRowIndex = testCaseId;
    const record = new OffersData(CsvReader.getRowByTestCaseId(SCENARIO6_CSV, testCaseId));
    await runNegativeOffers(this, record);
});

Then('positive Offers filter flow should succeed for JSON test case {string}', async function (testCaseId) {
    this.dataRowIndex = testCaseId;
    const record = JsonReader.getRecordByTestCaseId(SCENARIO6_JSON, testCaseId, OffersData);
    await runPositiveOffers(this, record);
});

Then('negative Offers validation should handle JSON test case {string}', async function (testCaseId) {
    this.dataRowIndex = testCaseId;
    const record = JsonReader.getRecordByTestCaseId(SCENARIO6_JSON, testCaseId, OffersData);
    await runNegativeOffers(this, record);
});

Given('the user opens an invalid Offers route {string}', async function (invalidRoute) {
    this.dataRowIndex = invalidRoute.replace(/[^a-zA-Z0-9]+/g, '_');
    this.offersPage = new OffersPageActions(this.page, this.expect);
    await this.offersPage.openOffersUrlRaw(invalidRoute);
});

Then('the browser should redirect away from {string} to the base Offers page', async function (invalidRoute) {
    await this.expect(this.page).toHaveURL(/\/offers\/?(\?.*)?$/i);
    this.expect(this.page.url()).not.toContain(invalidRoute);
});
