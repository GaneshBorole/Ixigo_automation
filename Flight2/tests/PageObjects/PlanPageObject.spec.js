const { BaseClass } = require('../BaseLibrary/BaseClass.spec.js');

class PlanPageObject extends BaseClass {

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

        // Flights page -> Plan entry points
        this.flightsHeaderLinks = this.page.locator("xpath=//a[@href='/flights' or @href='/hotels' or @href='/trains' or @href='/buses']");
        this.moreMenuButton = this.page.locator("button:has-text('More'), div:text-is('More')").first();
        this.planSubmenuLink = this.page.locator("xpath=//a[@data-testid='submenu-item' and contains(@href,'/plan')]");

        // Plan page header navigation
        this.planHeaderLogo = this.page.locator("xpath=(//a[@href='/'])[1]");
        this.headerFlightsLink = this.page.locator("xpath=(//a[@href='/flights'])[1]");
        this.headerHotelsLink = this.page.locator("xpath=(//a[@href='/hotels'])[1]");
        this.headerTrainsLink = this.page.locator("xpath=(//a[@href='/trains'])[1]");
        this.headerBusesLink = this.page.locator("xpath=(//a[@href='/buses'])[1]");
        this.headerOffersLink = this.page.locator("xpath=(//a[@href='/offers'])[1]");
        this.headerCustomerServiceLink = this.page.locator("xpath=(//a[@href='/help-center'])[1]");

        // Plan search controls
        this.fromFieldTrigger = this.page.locator("xpath=//div[span[text()='From']]").first();
        this.fromSearchInput = this.page.locator("input[placeholder='Search']:visible").first();
        this.fromSuggestionsContainer = this.page.locator("div.overflow-auto").first();
        this.travelMonthTrigger = this.page.locator("xpath=//div[span[text()='Travel month']]").first();
        this.travelMonthDropdown = this.page.locator(
            'div:has(> div:text-is("Travel Month")):visible, div.shadow-level1:has(span:text-is("December")):visible'
        ).first();
        this.planSearchButton = this.page.getByText('Search', { exact: true }).first();

        // Filters & Sliders
        this.filtersHeading = this.page.locator("xpath=//div[text()='Filters']").first();
        this.popularSectionHeading = this.page.locator("xpath=//div[text()='Popular']").first();
        this.clearAllButton = this.page.locator("xpath=//button[text()='Clear All']");
        this.sliders = this.page.locator("[role='slider']");

        // Destination cards & details page
        this.destinationCards = this.page.locator("a[href^='/plan/']");
        this.destinationHeading = this.page.locator("h1").first();
        this.noDestinationsMessage = this.page.getByText('No destinations found for the applied filters');
        this.resetFiltersButton = this.page.locator("xpath=//button[text()='Reset Filters']");
    }
}

module.exports = { PlanPageObject };
