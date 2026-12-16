const { BaseClass } = require('../BaseLibrary/BaseClass.spec.js');

class GroupBookingPageObject extends BaseClass {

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

        this.groupBookingLink = this.page.locator("xpath=//a[@data-testid='submenu-item' and contains(.,'Group Booking')]");
        this.mobileMenuButton = this.page.locator("xpath=//button[@aria-label='Open menu']");
        this.mobileGroupBookingLink = this.page.locator("a[href*='/group/']:visible").first();

        this.headerIxigoLogo = this.page.locator("xpath=//a[@href='/' and .//img[@alt='ixigo.com']]");
        this.groupOneWayButton = this.page.locator("xpath=//button[text()='One Way']");
        this.groupRoundTripButton = this.page.locator("xpath=//button[text()='Round Trip']");
        this.createGroupBookingLink = this.page.getByText('Create Group Booking', { exact: false }).first();
        this.groupOriginInput = this.page.locator("#origin");
        this.groupDestinationInput = this.page.locator("#destination");
        this.groupDepartureInput = this.page.locator("input[placeholder='Departure']");
        this.groupPassengersInput = this.page.locator("input[placeholder='Number of passengers']");
        this.groupEmailInput = this.page.locator("input[placeholder='Enter email']");
        this.groupPhoneInput = this.page.locator("xpath=//button[@aria-label='Select country code']/following::input[1]");
        this.groupAdditionalDetailsTextarea = this.page.locator("textarea[placeholder*='additional details']");
        this.groupTurnstileInput = this.page.locator("input[name='cf-turnstile-response']");
        this.groupBookingSubmitButton = this.page.locator("xpath=//button[contains(.,'Submit')]");
        this.groupBookingHeading = this.page.locator("xpath=//*[contains(.,'Group Travel') or contains(.,'Group Bookings')]").first();
    }
}

module.exports = { GroupBookingPageObject };
