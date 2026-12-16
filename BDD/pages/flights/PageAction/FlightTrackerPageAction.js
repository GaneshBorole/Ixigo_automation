import { FlightTrackerPageObject } from "../PageObject/FlightTrackerPageObject.js";

export class FlightTrackerPageAction extends FlightTrackerPageObject {
    /**
     * @param {import('@playwright/test').Page} page
     * @param {import('@playwright/test').expect} expect
     */
    constructor(page, expect) {
        super(page, expect);
    }

    async openFlightStatusPage() {
        await this.launchbrowserandgotourl(this.flightStatusUrl);
    }

    async switchToTab(tabName) {
        const tabBtn = this.getTabButton(tabName);
        await this.expect(tabBtn).toBeVisible({ timeout: 10000 });
        await tabBtn.click();
        await this.expect(this.departureInput).toBeVisible({ timeout: 10000 });
    }

    async switchToRouteTab() {
        await this.switchToTab('Route');
    }

    async clickSearchWithEmptyRoute() {
        await this.expect(this.departureInput).toHaveValue('');
        await this.expect(this.arrivalInput).toHaveValue('');
        await this.searchBtn.click();
        await this.page.waitForTimeout(800);
    }

    async clickSearchWithEmptyFlightNo() {
        await this.switchToTab('Flight No.');
        await this.searchBtn.click();
        await this.page.waitForTimeout(800);
    }

    async searchInvalidDepartureOnRoute(invalidText) {
        await this.switchToRouteTab();
        await this.departureInput.fill(invalidText);
        await this.page.waitForTimeout(600);
        await this.searchBtn.click();
        await this.page.waitForTimeout(600);
    }

    async openLinkAndVerifyUrl(linkText, expectedUrlRegex) {
        const link = this.getExactLink(linkText);
        await link.scrollIntoViewIfNeeded();
        await this.expect(link).toBeVisible({ timeout: 10000 });
        await Promise.all([
            this.page.waitForURL(new RegExp(expectedUrlRegex), {
                waitUntil: 'domcontentloaded',
                timeout: 30000
            }),
            link.click()
        ]);
    }
}
