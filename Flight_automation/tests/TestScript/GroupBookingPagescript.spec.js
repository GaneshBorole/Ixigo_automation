import { test, expect } from "@playwright/test";
import { GroupBookingPageAction } from "../PageAction/GroupBookingPageAction.js";
import { readJsonData, readExcelSheet, readExcelConfig } from "../../TestData/dataReader.js";
import { createBrowserContext } from "../../utils/browserUtils.js";

const jsonData = readJsonData('groupBookingData.json');
const excelSourceCases = readExcelSheet('SourceParams', 'groupBookingData.xlsx');
const excelConfig = readExcelConfig('groupBookingData.xlsx');

test.describe('TC_GroupBooking_01 - Access & Navigation from Flights Page', () => {
    let groupBooking;

    test.beforeEach(async ({ page }) => {
        groupBooking = new GroupBookingPageAction(page, expect);
    });

    // TC_11
    test('TC_11 - Verify Group Booking option is visible in Flights header', async () => {
        await groupBooking.openFlightsPage();
        await groupBooking.ensureGroupBookingLinkVisible();
        await expect(groupBooking.groupBookingLink).toHaveAttribute(
            'href',
            new RegExp(`rocket\\.ixigo\\.com\\/group\\/index\\.html\\?${jsonData.expected.sourceParam}`)
        );
    });

    // TC_12
    test('TC_12 - Verify clicking Group Booking opens Group Booking URL', async ({ page }) => {
        await groupBooking.openFlightsPage();
        await groupBooking.clickGroupBooking();
        await expect(page).toHaveURL(new RegExp(jsonData.expected.groupBookingUrlRegex));
    });

    // TC_13
    test('TC_13 - Verify Group Booking page title', async ({ page }) => {
        await groupBooking.openFlightsPage();
        await groupBooking.clickGroupBooking();
        await expect(page).toHaveTitle(excelConfig.expectedTitle);
    });

    // TC_14
    test('TC_14 - Verify Group Booking page loads without broken images or console errors', async ({ page }) => {
        await groupBooking.openFlightsPage();

        const pageErrors = [];
        page.on('pageerror', error => {
            if (
                page.url().includes('/support/group') &&
                !error.message.includes('challenges.cloudflare.com')
            ) {
                pageErrors.push(error.message);
            }
        });

        await groupBooking.clickGroupBooking();
        await groupBooking.verifyPageHealthAndLayout();

        expect(pageErrors).toEqual([]);
    });

    // TC_15
    test('TC_15 - Verify browser Back button returns to Flights page', async ({ page }) => {
        await groupBooking.openFlightsPage();
        await groupBooking.clickGroupBooking();
        await page.goBack({ waitUntil: 'domcontentloaded' });

        await expect(page).toHaveURL(new RegExp(jsonData.expected.flightsUrlRegex));
        await expect(groupBooking.searchFormBtn).toBeVisible();
    });

    // TC_16
    test('TC_16 - Verify ixigo logo on Group Booking page redirects to home page', async ({ page }) => {
        await groupBooking.launchbrowserandgotourl(groupBooking.groupBookingUrl);
        await groupBooking.clickIxigoLogo();

        await expect(page).toHaveURL(new RegExp(jsonData.expected.homeUrlRegex));
    });

    // TC_17
    test('TC_17 - Verify Ctrl + Click opens Group Booking in a new tab', async ({ page, context }) => {
        await groupBooking.openFlightsPage();
        const newTab = await groupBooking.ctrlClickGroupBooking(context);

        await expect(newTab).toHaveURL(new RegExp(jsonData.expected.groupBookingUrlRegex));
        await expect(page).toHaveURL(new RegExp(jsonData.expected.flightsUrlRegex));
    });

    // TC_18
    test('TC_18 - Verify Group Booking page on mobile viewport (390x844)', async ({ browser }, testInfo) => {
        const mobileContext = await createBrowserContext(browser, testInfo.project.name, {
            isMobile: true,
            viewport: jsonData.mobileViewport,
        });
        const mobilePage = await mobileContext.newPage();
        const mobileGroupBooking = new GroupBookingPageAction(mobilePage, expect);

        try {
            await mobileGroupBooking.openFlightsPage();
            await mobileGroupBooking.openMobileMenuAndTapGroupBooking();

            await expect(mobilePage).toHaveURL(new RegExp(jsonData.expected.groupBookingUrlRegex));
            await mobileGroupBooking.verifyPageHealthAndLayout();
        } finally {
            await mobileContext.close();
        }
    });

    // TC_19 (Data-driven from TestData/groupBookingData.xlsx -> SourceParams sheet)
    for (const row of excelSourceCases) {
        test(`TC_19 - Verify source parameter "${row.source}" (${row.caseType}) does not crash the page`, async ({ page }) => {
            await groupBooking.openGroupBookingWithSource(row.source);

            await expect(groupBooking.pageBody).toBeVisible();
            const bodyText = await groupBooking.pageBody.innerText();
            expect(bodyText.trim().length).toBeGreaterThan(0);
            await expect(page).toHaveTitle(row.expectedTitle);
        });
    }

    // TC_20
    test('TC_20 - Verify offline and online recovery on Group Booking link', async ({ page, context }) => {
        await groupBooking.openFlightsPage();
        await groupBooking.ensureGroupBookingLinkVisible();

        await context.setOffline(true);
        await expect(
            Promise.all([
                page.waitForURL(/support\/group/, { timeout: 4000 }),
                groupBooking.groupBookingLink.evaluate((el) => {
                    el.removeAttribute('target');
                    el.click();
                })
            ])
        ).rejects.toThrow();

        await context.setOffline(false);
        await groupBooking.openFlightsPage();
        await groupBooking.clickGroupBooking();

        await expect(page).toHaveURL(new RegExp(jsonData.expected.groupBookingUrlRegex));
    });
});
