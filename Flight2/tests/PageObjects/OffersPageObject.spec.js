const { BaseClass } = require('../BaseLibrary/BaseClass.spec.js');

class OffersPageObject extends BaseClass {

    /**
     *
     * @param {import ('@playwright/test').Page} page
     * @param {import ('@playwright/test').Expect} expect
     *
     */
    constructor(page, expect) {
        super(page, expect);

        this.popupIframe = this.page.locator("xpath=//iframe[@id='wiz-iframe-intent']");
        this.popupCloseButton = this.page.frameLocator('#wiz-iframe-intent').locator("xpath=//button[@id='closeButton']");
        this.loginButton = this.page.locator("xpath=(//button[contains(.,'Log in')])[1]");

        this.headerOffersLink = this.page.locator("a[href='/offers']:visible").first();
        this.breadcrumbHomeLink = this.page.locator("a[href='/']:text-is('Home')").first();
        this.breadcrumbOffersText = this.page.locator("xpath=//a[@href='/' and text()='Home']/following::*[normalize-space()='Offers'][1]");

        this.allOffersTab = this.page.locator("a[href='/offers']:text-is('All Offers')");
        this.flightsOffersTab = this.page.locator("a[href='/offers/tag/flight-offers']:text-is('Flights')");
        this.trainsOffersTab = this.page.locator("a[href='/offers/tag/trains']:text-is('Trains')");
        this.hotelsOffersTab = this.page.locator("a[href='/offers/tag/hotels']:text-is('Hotels')");
        this.busesOffersTab = this.page.locator("a[href='https://bus.ixigo.com/offers']:text-is('Buses')");

        this.domesticFilterButton = this.page.locator("div[role='button']:has(p:text-is('Domestic'))").first();
        this.internationalFilterButton = this.page.locator("div[role='button']:has(p:text-is('International'))").first();

        this.hdfcBankCheckbox = this.page.locator("input[id='HDFC Bank']").first();
        this.indianBankCheckbox = this.page.locator("input[id='Indian Bank']").first();

        this.offerCardTitles = this.page.locator("h2.body-lg");
        this.offerCardCategoryBadges = this.page.locator("p.body-sm.text-subbrand-500.font-medium");
        this.noOffersMessage = this.page.getByText(/no offers found/i).first();
    }
}

module.exports = { OffersPageObject };
