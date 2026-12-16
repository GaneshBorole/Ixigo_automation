import { BaseClass } from "../../BaseLibrary/BaseClass.js";
import { readJsonData } from "../../../../utils/dataReader.js";

export class GroupBookingPageObject extends BaseClass {
    /**
     * @param {import('@playwright/test').Page} page
     * @param {import('@playwright/test').expect} expect
     */
    constructor(page, expect) {
        super(page, expect);

        const testData = readJsonData('groupBookingData.json');

        // URLs loaded dynamically from TestData/groupBookingData.json
        this.flightsUrl = testData.urls.flightsUrl;
        this.groupBookingUrl = testData.urls.groupBookingUrl;
        this.invalidSourceUrl = testData.urls.invalidSourceUrl;

        // Flights Page Locators
        this.moreMenuBtn = page.getByText('More', { exact: true }).first();
        this.groupBookingLink = page.locator('a[href*="rocket.ixigo.com/group/"]').last();
        this.searchFormBtn = page.getByRole('button', { name: 'Search' }).first();

        // Mobile Menu Locators
        this.mobileMenuBtn = page.locator('header button, [aria-label*="menu" i]').first();

        // Group Booking Page Locators
        this.ixigoLogo = page.locator('a[href="/"], a[href="https://www.ixigo.com/"], a[href="https://www.ixigo.com"], img[alt*="ixigo" i]').first();
        this.pageBody = page.locator('body');

        // Ad / Login Popup Close Button Locators
        this.closeAdPopupBtn = page.locator(
            'button[aria-label*="close" i], [data-testid*="close" i], .ixigo-popup-close, button:has-text("✕"), button:has-text("×"), [class*="close" i] svg'
        ).first();




    }
}
