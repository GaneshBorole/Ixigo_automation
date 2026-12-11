import { OffersPageObject } from "../PageObject/OffersPageObject.js";

export class OffersPageAction extends OffersPageObject {
    /**
     * @param {import('@playwright/test').Page} page
     * @param {import('@playwright/test').expect} expect
     */
    constructor(page, expect) {
        super(page, expect);
    }

    async openOffersPage() {
        await this.launchbrowserandgotourl(this.offersUrl);
        await this.page.waitForLoadState('load', { timeout: 15000 }).catch(() => {});
    }

    async clickHomeBreadcrumb() {
        await this.expect(this.homeBreadcrumb).toBeVisible({ timeout: 10000 });
        await Promise.all([
            this.page.waitForURL(/^https:\/\/www\.ixigo\.com\/?$/, {
                waitUntil: 'domcontentloaded',
                timeout: 30000
            }),
            this.homeBreadcrumb.click()
        ]);
    }

    async clickCategoryTab(href, expectedUrlRegex) {
        const tab = this.getCategoryTabByHref(href);
        await this.expect(tab).toBeVisible({ timeout: 10000 });
        await Promise.all([
            this.page.waitForURL(new RegExp(expectedUrlRegex), {
                waitUntil: 'domcontentloaded',
                timeout: 30000
            }),
            tab.click()
        ]);
    }

    async clickFlightBookingFooterLink() {
        await this.flightBookingFooterLink.scrollIntoViewIfNeeded();
        await this.expect(this.flightBookingFooterLink).toBeVisible({ timeout: 10000 });
        await Promise.all([
            this.page.waitForURL(/ixigo\.com\/flights/, {
                waitUntil: 'domcontentloaded',
                timeout: 30000
            }),
            this.flightBookingFooterLink.click()
        ]);
    }

    async openInvalidOfferSlug(slug) {
        await this.launchbrowserandgotourl(`${this.offersUrl}/${encodeURIComponent(slug)}`);
    }
}
