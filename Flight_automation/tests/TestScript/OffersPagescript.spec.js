import { test, expect } from "@playwright/test";
import { OffersPageAction } from "../PageAction/OffersPageAction.js";
import { readJsonData, readExcelSheet, readExcelConfig } from "../../TestData/dataReader.js";

const offersJson = readJsonData('offersData.json');
const offersTabsExcel = readExcelSheet('CategoryTabs', 'offersData.xlsx');
const offersConfigExcel = readExcelConfig('offersData.xlsx');

test.describe('TC_Offers_01 - Offers Listing, Category Tabs & Navigation', () => {
    let offers;

    test.beforeEach(async ({ page }) => {
        offers = new OffersPageAction(page, expect);
    });

    // Positive: Title & Home breadcrumb
    test('TC_50 - Verify Offers page title and Home breadcrumb navigation', async ({ page }) => {
        await offers.openOffersPage();
        await expect(page).toHaveTitle(offersConfigExcel.offersTitle);
        await offers.clickHomeBreadcrumb();
        await expect(page).toHaveURL(new RegExp(offersJson.expected.homeUrlRegex));
    });

    // Positive (Data-Driven from Excel): Category tabs
    for (const tabRow of offersTabsExcel) {
        test(`TC_53 - Verify "${tabRow.tabName}" category tab updates URL`, async ({ page }) => {
            await offers.openOffersPage();
            await offers.clickCategoryTab(tabRow.href, tabRow.expectedUrlRegex);
            await expect(page).toHaveURL(new RegExp(tabRow.expectedUrlRegex));
        });
    }

    // Positive: Filters visible & Flight Booking footer link
    test('TC_66 - Verify Offers filters and Flight Booking footer navigation', async ({ page }) => {
        await offers.openOffersPage();
        await expect(offers.getFilterByText('Domestic')).toBeVisible();
        await expect(offers.getFilterByText('International')).toBeVisible();
        await expect(offers.getFilterByText('HDFC Bank')).toBeVisible();
        await offers.clickFlightBookingFooterLink();
        await expect(page).toHaveURL(new RegExp(offersJson.expected.flightsUrlRegex));
    });

    // Negative (Data-Driven from JSON): Invalid offer URLs
    for (const badSlug of offersJson.invalidOfferSlugs) {
        test(`TC_67 - Verify invalid offer slug "${badSlug}" redirects safely without crash`, async ({ page }) => {
            await offers.openInvalidOfferSlug(badSlug);
            await expect(page).toHaveURL(new RegExp(offersJson.expected.offersUrlRegex));
            const bodyText = await offers.pageBody.innerText();
            expect(bodyText.trim().length).toBeGreaterThan(0);
        });
    }
});
