const { GroupBookingPageObject } = require("../PageObjects/GroupBookingPageObject.spec.js");

class GroupBookingPageActions extends GroupBookingPageObject {

    /**
     *
     * @param {import ('@playwright/test').Page} page
     * @param {import ('@playwright/test').Expect} expect
     *
     */
    constructor(page, expect) {
        super(page, expect);
    }

    async waitForHomePageLoad() {
        await this.page.addLocatorHandler(this.popupIframe, async () => {
            if (await this.popupCloseButton.isVisible().catch(() => false)) {
                await this.popupCloseButton.click();
            }
        });
        await this.loginButton.waitFor({ state: 'visible', timeout: 25000 });
        await this.groupBookingLink.waitFor({ state: 'visible', timeout: 25000 });
        if (await this.popupIframe.waitFor({ state: 'visible', timeout: 4000 }).then(() => true).catch(() => false)) {
            if (await this.popupCloseButton.isVisible().catch(() => false)) {
                await this.popupCloseButton.click().catch(() => {});
            }
            await this.popupIframe.waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {});
        }
    }

    async clickGroupBooking(clickOptions = {}) {
        await this.scrollToElement(this.groupBookingLink);
        const [newPage] = await Promise.all([
            this.page.context().waitForEvent('page', { timeout: 20000 }).catch(() => null),
            this.groupBookingLink.click(clickOptions),
        ]);
        const activePage = newPage || this.page;
        await activePage.waitForLoadState('domcontentloaded').catch(() => {});
        return { activePage, openedNewTab: !!newPage };
    }

    async openGroupBookingPage(url = 'https://www.ixigo.com/support/group?p=app_search_form') {
        const response = await this.page.goto(url, { waitUntil: 'domcontentloaded' });
        await this.groupBookingSubmitButton.waitFor({ state: 'visible', timeout: 20000 });
        return response;
    }

    async clickHeaderIxigoLogo() {
        await this.scrollToElement(this.headerIxigoLogo);
        await this.headerIxigoLogo.click();
        await this.page.waitForURL(/^https:\/\/www\.ixigo\.com\/?$/, {
            waitUntil: 'domcontentloaded',
            timeout: 30000,
        });
    }

    async openMobileFlightsAndTapGroupBooking(url = 'https://www.ixigo.com/flights') {
        await this.page.addLocatorHandler(this.popupIframe, async () => {
            if (await this.popupCloseButton.isVisible().catch(() => false)) {
                await this.popupCloseButton.click();
            }
        });
        await this.page.goto(url, { waitUntil: 'domcontentloaded' });
        if (await this.mobileMenuButton.isVisible().catch(() => false)) {
            await this.mobileMenuButton.tap();
            await this.page.waitForTimeout(500);
        }
        await this.mobileGroupBookingLink.waitFor({ state: 'visible', timeout: 25000 });
        await this.scrollToElement(this.mobileGroupBookingLink);

        const [newPage] = await Promise.all([
            this.page.context().waitForEvent('page', { timeout: 10000 }).catch(() => null),
            this.mobileGroupBookingLink.tap(),
        ]);
        const activePage = newPage || this.page;
        await activePage.waitForLoadState('domcontentloaded').catch(() => {});
        return { activePage, openedNewTab: !!newPage };
    }

    async openGroupFormFromCreateLink() {
        await this.createGroupBookingLink.waitFor({ state: 'visible', timeout: 10000 });
        const [newPage] = await Promise.all([
            this.page.context().waitForEvent('page', { timeout: 10000 }).catch(() => null),
            this.createGroupBookingLink.click(),
        ]);
        const activePage = newPage || this.page;
        await activePage.waitForURL(/\/(support\/)?group/i, { waitUntil: 'domcontentloaded', timeout: 30000 });
        const targetGroupActions = new GroupBookingPageActions(activePage, this.expect);
        await targetGroupActions.groupBookingSubmitButton.waitFor({ state: 'visible', timeout: 20000 });
        return { activePage, groupPage: targetGroupActions };
    }

    async selectGroupTripType(tripType) {
        const button = tripType === 'Round Trip' ? this.groupRoundTripButton : this.groupOneWayButton;
        await this.scrollToElement(button);
        await button.click();
    }

    async fillGroupBookingForm({ originCity, origin, destinationCity, destination, passengers, name, mobile, phone, email, notes }) {
        await this.scrollToElement(this.groupOriginInput);
        await this.groupOriginInput.fill(originCity ?? origin ?? '');
        await this.groupDestinationInput.fill(destinationCity ?? destination ?? '');
        await this.groupPassengersInput.fill(passengers !== undefined ? String(passengers) : '');
        await this.groupEmailInput.fill(email ?? '');
        await this.groupPhoneInput.fill(mobile ?? phone ?? '');
        const detailsText = notes || (name ? `Contact Name: ${name}, Group size: ${passengers}` : '');
        await this.groupAdditionalDetailsTextarea.fill(detailsText);
    }

    async getGroupFieldSnapshot() {
        return {
            origin: await this.groupOriginInput.inputValue(),
            destination: await this.groupDestinationInput.inputValue(),
            passengers: await this.groupPassengersInput.inputValue(),
            email: await this.groupEmailInput.inputValue(),
            phone: await this.groupPhoneInput.inputValue(),
            notes: await this.groupAdditionalDetailsTextarea.inputValue(),
            submitEnabled: await this.groupBookingSubmitButton.isEnabled(),
            turnstileAttached: (await this.groupTurnstileInput.count()) > 0,
        };
    }
}

module.exports = { GroupBookingPageActions };
