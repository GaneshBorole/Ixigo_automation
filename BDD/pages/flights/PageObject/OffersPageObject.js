import { BaseClass } from "../../BaseLibrary/BaseClass.js";
import { readJsonData } from "../../../../utils/dataReader.js";

export class OffersPageObject extends BaseClass {
    /**
     * @param {import('@playwright/test').Page} page
     * @param {import('@playwright/test').expect} expect
     */
    constructor(page, expect) {
        super(page, expect);

        const data = readJsonData('offersData.json');
        this.offersUrl = data.urls.offersUrl;

        // Offers Page Locators
        this.homeBreadcrumb = page.locator('a[href="/"]', { hasText: /^Home$/ }).first();
        this.flightBookingFooterLink = page.locator('a[href*="/flights"]', { hasText: /^Flight Booking$/ }).first();
        this.pageBody = page.locator('body');
    }

    /**
     * Return an offer category tab link by its href attribute.
     * @param {string} href
     */
    getCategoryTabByHref(href) {
        return this.page.locator(`a[href="${href}"]`).first();
    }

    /**
     * Return a filter label/option by exact visible text.
     * @param {string} filterText
     */
    getFilterByText(filterText) {
        return this.page.getByText(filterText, { exact: true }).first();
    }
}
