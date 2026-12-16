const { OffersPageObject } = require("../PageObjects/OffersPageObject.spec.js");

class OffersPageActions extends OffersPageObject {

    /**
     *
     * @param {import ('@playwright/test').Page} page
     * @param {import ('@playwright/test').Expect} expect
     *
     */
    constructor(page, expect) {
        super(page, expect);
    }

    async registerOffersPopupHandler() {
        await this.page.addLocatorHandler(this.popupIframe, async () => {
            if (await this.popupCloseButton.isVisible().catch(() => false)) {
                await this.popupCloseButton.click();
            }
        });
    }

    async openFlightsAndClickOffersHeader() {
        await this.registerOffersPopupHandler();
        await this.launchBrowserAndGotoURL("https://www.ixigo.com/flights");
        await this.loginButton.waitFor({ state: 'visible', timeout: 25000 });
        await this.scrollToElement(this.headerOffersLink);
        await this.headerOffersLink.click();
        await this.page.waitForURL(/\/offers/i, { waitUntil: 'domcontentloaded', timeout: 30000 });
        await this.offerCardTitles.first().waitFor({ state: 'visible', timeout: 25000 });
    }

    async openOffersPage(url = "https://www.ixigo.com/offers") {
        await this.registerOffersPopupHandler();
        await this.launchBrowserAndGotoURL(url);
        await this.offerCardTitles.first().waitFor({ state: 'visible', timeout: 25000 });
    }

    async clickBreadcrumbHome() {
        await this.scrollToElement(this.breadcrumbHomeLink);
        await this.breadcrumbHomeLink.click();
        await this.page.waitForURL(/^https:\/\/www\.ixigo\.com\/?$/, { waitUntil: 'domcontentloaded', timeout: 30000 });
    }

    async verifyCategoryTabsVisible() {
        const tabs = [
            this.allOffersTab,
            this.flightsOffersTab,
            this.trainsOffersTab,
            this.hotelsOffersTab,
            this.busesOffersTab,
        ];
        for (const tab of tabs) {
            await this.expect(tab).toBeVisible();
        }
    }

    async selectCategoryTab(tabName) {
        const tabMap = {
            'All Offers': this.allOffersTab,
            'Flights': this.flightsOffersTab,
            'Trains': this.trainsOffersTab,
            'Hotels': this.hotelsOffersTab,
            'Buses': this.busesOffersTab,
        };
        const tab = tabMap[tabName];
        await this.scrollToElement(tab);
        await tab.click();
        await this.page.waitForTimeout(1200);
        await this.offerCardTitles.first().waitFor({ state: 'visible', timeout: 20000 });
    }

    async selectJourneyType(journeyType) {
        const button = journeyType === 'International'
            ? this.internationalFilterButton
            : this.domesticFilterButton;
        await this.scrollToElement(button);
        await button.click();
        await this.page.waitForTimeout(800);
        return button;
    }

    async selectBankFilter(bankName) {
        const checkbox = bankName === 'Indian Bank'
            ? this.indianBankCheckbox
            : this.page.locator(`input[id="${bankName}"]`).first();
        await this.scrollToElement(checkbox);
        await checkbox.click({ force: true });
        await this.page.waitForTimeout(800);
    }

    async getOfferTitles() {
        return (await this.offerCardTitles.allInnerTexts()).map(t => t.trim()).filter(Boolean);
    }

    async getOfferCategoryBadges() {
        return (await this.offerCardCategoryBadges.allInnerTexts()).map(t => t.trim()).filter(Boolean);
    }

    async getBankFilterCount(bankName) {
        return await this.page.locator(`input[id="${bankName}"]`).count();
    }

    async openOffersUrlRaw(relativeOrFullUrl) {
        await this.registerOffersPopupHandler();
        const targetUrl = relativeOrFullUrl.startsWith('http')
            ? relativeOrFullUrl
            : `https://www.ixigo.com${relativeOrFullUrl}`;
        await this.launchBrowserAndGotoURL(targetUrl);
        await this.page.waitForTimeout(1000);
    }
}

module.exports = { OffersPageActions };
