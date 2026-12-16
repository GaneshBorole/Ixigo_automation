const { test, expect } = require('@playwright/test');
const { GroupBookingPageActions } = require('../PageActions/GroupBookingPageActions.spec.js');

test.describe('Group Booking Test', () => {
    test('TC_GroupBooking_01 - Click on Group Booking and click browser Back button', async ({ page }) => {
        test.setTimeout(90000);

        const groupBookingPage = new GroupBookingPageActions(page, expect);

        await groupBookingPage.launchBrowserAndGotoURL("https://www.ixigo.com/");
        await groupBookingPage.waitForHomePageLoad();

        // 1. Click on "Group Booking"
        const { activePage, openedNewTab } = await groupBookingPage.clickGroupBooking();
        await activePage.waitForURL(/\/support\/group/i, { timeout: 30000 });
        await expect(activePage).toHaveURL(/\/support\/group/i);

        // 2. Click the browser Back button
        const backNavigation = await activePage.goBack();
        if (openedNewTab) {
            expect(backNavigation).toBeNull();
            await expect(activePage).toHaveURL(/\/support\/group/i);
            await expect(page).toHaveURL(/^https:\/\/www\.ixigo\.com\/?$/);
        } else {
            await expect(activePage).toHaveURL(/^https:\/\/www\.ixigo\.com\/?$/);
        }
    });

    test('TC_GroupBooking_02 - Open Group Booking page and click ixigo logo in header', async ({ page }) => {
        test.setTimeout(90000);

        const groupBookingPage = new GroupBookingPageActions(page, expect);

        // 1. Open the Group Booking page
        await groupBookingPage.openGroupBookingPage();
        await expect(page).toHaveURL(/\/support\/group/i);

        // 2. Click the ixigo logo in the header
        await groupBookingPage.clickHeaderIxigoLogo();
        await expect(page).toHaveURL(/^https:\/\/www\.ixigo\.com\/?$/);
    });

    test('TC_GroupBooking_03 - Press Ctrl and click on Group Booking and switch to new tab', async ({ page }) => {
        test.setTimeout(90000);

        const groupBookingPage = new GroupBookingPageActions(page, expect);

        await groupBookingPage.launchBrowserAndGotoURL("https://www.ixigo.com/");
        await groupBookingPage.waitForHomePageLoad();

        // 1. Press Ctrl and click on "Group Booking"
        const { activePage, openedNewTab } = await groupBookingPage.clickGroupBooking({ modifiers: ['Control'] });
        expect(openedNewTab).toBe(true);

        // 2. Switch to the new tab and verify Group Booking page
        await activePage.bringToFront();
        await activePage.waitForURL(/\/support\/group/i, { timeout: 30000 });
        await expect(activePage).toHaveTitle(/Group Flight Ticket Booking/i);
    });

    test('TC_GroupBooking_04 - Open flights in mobile view, open menu and tap Group Booking', async ({ browser }) => {
        test.setTimeout(90000);

        const mobileContext = await browser.newContext({
            viewport: { width: 390, height: 844 },
            isMobile: true,
            hasTouch: true,
            userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
        });

        try {
            const mobilePage = await mobileContext.newPage();
            mobilePage.setDefaultNavigationTimeout(60000);
            const groupBookingPage = new GroupBookingPageActions(mobilePage, expect);

            // 1. Open https://www.ixigo.com/flights in mobile view
            // 2. Open the menu (if present) and tap "Group Booking"
            const { activePage } = await groupBookingPage.openMobileFlightsAndTapGroupBooking();
            await activePage.waitForURL(/\/support\/group/i, { timeout: 30000 });
            await expect(activePage).toHaveURL(/\/support\/group/i);
        } finally {
            await mobileContext.close();
        }
    });

    test('TC_GroupBooking_05 - Open Group Booking with invalid_source_123 and observe the page', async ({ page }) => {
        test.setTimeout(90000);

        const groupBookingPage = new GroupBookingPageActions(page, expect);

        // 1. Open https://www.ixigo.com/support/group?p=invalid_source_123
        const response = await groupBookingPage.openGroupBookingPage("https://www.ixigo.com/support/group?p=invalid_source_123");

        // 2. Observe the page
        expect(response?.status()).toBe(200);
        await expect(page).toHaveURL(/\/support\/group\?p=invalid_source_123/i);
        await expect(page).toHaveTitle(/Group Flight Ticket Booking/i);
        await expect(groupBookingPage.groupBookingHeading).toBeVisible();
        await expect(groupBookingPage.groupBookingSubmitButton).toBeVisible();
    });

    test('TC_GroupBooking_06 - Disconnect internet, click Group Booking, reconnect and click Reload', async ({ page, context }) => {
        test.setTimeout(90000);

        const groupBookingPage = new GroupBookingPageActions(page, expect);

        await groupBookingPage.launchBrowserAndGotoURL("https://www.ixigo.com/");
        await groupBookingPage.waitForHomePageLoad();

        // 1. Disconnect the internet
        await context.setOffline(true);

        // 2. Click on "Group Booking"
        const { activePage } = await groupBookingPage.clickGroupBooking();
        await expect(activePage.locator('body')).toContainText(/ERR_INTERNET_DISCONNECTED|No internet|offline/i, {
            timeout: 15000,
        });

        // 3. Reconnect the internet and click Reload
        await context.setOffline(false);
        await activePage.reload({ waitUntil: 'domcontentloaded', timeout: 30000 });
        await activePage.waitForURL(/\/support\/group/i, { timeout: 30000 });
        await expect(activePage).toHaveTitle(/Group Flight Ticket Booking/i);
    });
});
