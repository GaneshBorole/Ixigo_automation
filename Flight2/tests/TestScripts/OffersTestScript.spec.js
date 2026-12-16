const { test, expect } = require('@playwright/test');
const { OffersPageActions } = require('../PageActions/OffersPageActions.spec.js');
const { CommonUtils } = require('../../utils/CommonUtils.js');

const offersData = CommonUtils.loadTestData('offersData.json');

test.describe('TC_Offers_01 - Offers Page Listing, Category Tabs & Filters Test', () => {
    test('TC_Offers_01_01 - Validate Offers option in Flights header opens Offers page with correct title', async ({ page }) => {
        test.setTimeout(90000);

        const offersPage = new OffersPageActions(page, expect);
        await offersPage.openFlightsAndClickOffersHeader();
        await expect(page).toHaveURL(/\/offers/i);
        await expect(page).toHaveTitle(offersData.expectedTitle);
    });

    test('TC_Offers_01_02 - Validate breadcrumb is displayed and Home opens ixigo home page', async ({ page }) => {
        test.setTimeout(90000);

        const offersPage = new OffersPageActions(page, expect);
        await offersPage.openOffersPage(offersData.offersUrl);
        await expect(offersPage.breadcrumbHomeLink).toBeVisible();
        await expect(offersPage.breadcrumbOffersText).toBeVisible();

        await offersPage.clickBreadcrumbHome();
        await expect(page).toHaveURL(/^https:\/\/www\.ixigo\.com\/?$/);
    });

    test('TC_Offers_01_03 - Validate offer category tabs (All Offers, Flights, Trains, Hotels, Buses) are displayed', async ({ page }) => {
        test.setTimeout(90000);

        const offersPage = new OffersPageActions(page, expect);
        await offersPage.openOffersPage(offersData.offersUrl);
        await offersPage.verifyCategoryTabsVisible();
    });

    test('TC_Offers_01_04 - Validate Flights tab displays only flight offers and updates URL', async ({ page }) => {
        test.setTimeout(90000);

        const offersPage = new OffersPageActions(page, expect);
        await offersPage.openOffersPage(offersData.offersUrl);
        await offersPage.selectCategoryTab('Flights');

        await expect(page).toHaveURL(new RegExp(offersData.flightsTabUrl, 'i'));
        const badges = await offersPage.getOfferCategoryBadges();
        expect(badges.length).toBeGreaterThan(0);
        for (const badge of badges) {
            expect(badge).toBe('Flights');
        }
    });

    test('TC_Offers_01_05 - Validate Hotels tab displays only hotel offers', async ({ page }) => {
        test.setTimeout(90000);

        const offersPage = new OffersPageActions(page, expect);
        await offersPage.openOffersPage(offersData.offersUrl);
        await offersPage.selectCategoryTab('Hotels');

        await expect(page).toHaveURL(new RegExp(offersData.hotelsTabUrl, 'i'));
        const badges = await offersPage.getOfferCategoryBadges();
        expect(badges.length).toBeGreaterThan(0);
        for (const badge of badges) {
            expect(badge).toBe('Hotels');
        }
    });

    test('TC_Offers_01_06 - Validate Journey Type Domestic filter displays only domestic offers', async ({ page }) => {
        test.setTimeout(90000);

        const offersPage = new OffersPageActions(page, expect);
        await offersPage.openOffersPage(offersData.offersUrl);
        const domBtn = await offersPage.selectJourneyType(offersData.domesticJourney);

        await expect(domBtn).toHaveClass(/border-subbrand-500/);
        const titles = await offersPage.getOfferTitles();
        expect(titles.length).toBeGreaterThan(0);
        expect(titles.some(title => /\bInternational\b/i.test(title))).toBe(false);
    });

    test('TC_Offers_01_07 - Validate Journey Type International filter displays only international offers', async ({ page }) => {
        test.setTimeout(90000);

        const offersPage = new OffersPageActions(page, expect);
        await offersPage.openOffersPage(offersData.offersUrl);
        const intlBtn = await offersPage.selectJourneyType(offersData.internationalJourney);

        await expect(intlBtn).toHaveClass(/border-subbrand-500/);
        await expect(offersPage.domesticFilterButton).toHaveClass(/border-secondary/);
        const titles = await offersPage.getOfferTitles();
        expect(titles.length).toBeGreaterThan(0);
        expect(titles.some(title => /\bDomestic\b/i.test(title))).toBe(false);
    });

    test('TC_Offers_01_08 - Validate Popular Banks HDFC Bank filter displays only matching offers', async ({ page }) => {
        test.setTimeout(90000);

        const offersPage = new OffersPageActions(page, expect);
        await offersPage.openOffersPage(offersData.offersUrl);
        await offersPage.selectBankFilter(offersData.hdfcBank);

        await expect(offersPage.hdfcBankCheckbox).toBeChecked();
        const titles = await offersPage.getOfferTitles();
        expect(titles.length).toBeGreaterThan(0);
        for (const title of titles) {
            expect(title).toMatch(/HDFC/i);
        }
    });

    test('TC_Offers_01_09 - Validate no offers found message is displayed when selected filters return no offers', async ({ page }) => {
        test.setTimeout(90000);

        const offersPage = new OffersPageActions(page, expect);
        await offersPage.openOffersPage(offersData.offersUrl);

        await offersPage.selectBankFilter(offersData.domesticOnlyBank);
        await offersPage.selectJourneyType(offersData.internationalJourney);

        await expect(offersPage.noOffersMessage).toBeVisible({ timeout: 5000 });
        expect(await offersPage.offerCardTitles.count()).toBe(0);
    });
});
