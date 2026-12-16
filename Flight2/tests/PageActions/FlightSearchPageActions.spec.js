const { FlightSearchPageObject } = require("../PageObjects/FlightSearchPageObject.spec.js");
const { CommonUtils } = require("../../utils/CommonUtils.js");

class FlightSearchPageActions extends FlightSearchPageObject {

    /**
     *
     * @param {import ('@playwright/test').Page} page
     * @param {import ('@playwright/test').Expect} expect
     *
     */
    constructor(page, expect) {
        super(page, expect);
    }

    async waitForFlightSearchPageLoad() {
        await this.page.addLocatorHandler(this.popupIframe, async () => {
            if (await this.popupCloseButton.isVisible().catch(() => false)) {
                await this.popupCloseButton.click();
            }
        });
        await this.loginButton.waitFor({ state: 'visible', timeout: 25000 });
    }

    async selectTripType(tripType) {
        const tab = tripType === 'Round Trip' ? this.roundTripTab : this.oneWayTab;
        await this.scrollToElement(tab);
        await tab.click();
    }

    async enterCity(displayLocator, inputLocator, fieldLabel, cityName, airportCode) {
        const suggestion = this.page
            .locator("[role='listitem']:visible")
            .filter({ has: this.page.locator(`span:text-is("${airportCode}")`) })
            .first();

        for (let attempt = 0; attempt < 2; attempt++) {
            if (!(await inputLocator.waitFor({ state: 'visible', timeout: 1500 }).then(() => true).catch(() => false))) {
                const trigger = (await displayLocator.isVisible().catch(() => false))
                    ? displayLocator
                    : displayLocator.getByText(fieldLabel, { exact: true });
                await this.scrollToElement(trigger);
                await trigger.click();
                await inputLocator.waitFor({ state: 'visible', timeout: 10000 });
            }

            await inputLocator.click();
            await inputLocator.fill('');
            await inputLocator.pressSequentially(cityName, { delay: 60 });
            await this.popularAirportsHeading.waitFor({ state: 'hidden', timeout: 4000 }).catch(() => { });
            await this.page.waitForTimeout(300);

            if (await suggestion.waitFor({ state: 'visible', timeout: 5000 }).then(() => true).catch(() => false)) {
                await suggestion.click();
                return;
            }
        }

        await suggestion.waitFor({ state: 'visible', timeout: 10000 });
        await suggestion.click();
    }

    async enterOriginCity(cityName, airportCode) {
        await this.enterCity(this.originDisplay, this.originInput, 'From', cityName, airportCode);
    }

    async clearOriginCity() {
        if (!(await this.originInput.isVisible().catch(() => false))) {
            const trigger = (await this.originDisplay.isVisible().catch(() => false))
                ? this.originDisplay
                : this.originDisplay.getByText('From', { exact: true });
            await this.scrollToElement(trigger);
            await trigger.click();
            await this.originInput.waitFor({ state: 'visible', timeout: 10000 });
        }
        await this.originInput.click();
        await this.originInput.fill('');
        await this.page.keyboard.press('Escape').catch(() => {});
    }

    async typeInvalidOriginAndCountMatches(invalidCityText, expectedMissingCode) {
        if (!(await this.originInput.isVisible().catch(() => false))) {
            const trigger = (await this.originDisplay.isVisible().catch(() => false))
                ? this.originDisplay
                : this.originDisplay.getByText('From', { exact: true });
            await this.scrollToElement(trigger);
            await trigger.click();
            await this.originInput.waitFor({ state: 'visible', timeout: 10000 });
        }
        await this.originInput.click();
        await this.originInput.fill('');
        await this.originInput.pressSequentially(invalidCityText, { delay: 50 });
        await this.page.waitForTimeout(500);

        const matchingSuggestion = this.page
            .locator("[role='listitem']:visible")
            .filter({ has: this.page.locator(`span:text-is("${expectedMissingCode}")`) });
        return matchingSuggestion.count();
    }

    async enterDestinationCity(cityName, airportCode) {
        await this.enterCity(this.destinationDisplay, this.destinationInput, 'To', cityName, airportCode);
    }

    async clickSwapCitiesButton() {
        await this.scrollToElement(this.swapCitiesButton);
        await this.swapCitiesButton.click();
    }

    async openCalendar(triggerLocator) {
        if (!(await this.calendarContainer.waitFor({ state: 'visible', timeout: 2500 }).then(() => true).catch(() => false))) {
            await this.scrollToElement(triggerLocator);
            await triggerLocator.click();
            if (!(await this.calendarContainer.waitFor({ state: 'visible', timeout: 3000 }).then(() => true).catch(() => false))) {
                await triggerLocator.click();
                await this.calendarContainer.waitFor({ state: 'visible', timeout: 10000 });
            }
        }
    }

    async selectDate(triggerLocator, dateStr) {
        await this.openCalendar(triggerLocator);
        await this.calendarContainer
            .locator('button.react-calendar__tile:not(.react-calendar__month-view__days__day--neighboringMonth)')
            .first()
            .waitFor({ state: 'visible', timeout: 5000 })
            .catch(() => {});

        const ariaLabel = CommonUtils.formatCalendarAriaLabel(dateStr);
        const dateTile = this.page
            .locator(
                `.react-calendar button.react-calendar__tile:not(.react-calendar__month-view__days__day--neighboringMonth):has(abbr[aria-label="${ariaLabel}"])`
            )
            .first();

        for (let step = 0; step < 12; step++) {
            if (await dateTile.isVisible().catch(() => false)) break;
            if (!(await this.calendarNextMonthButton.isEnabled().catch(() => false))) break;
            await this.calendarNextMonthButton.click();
            await this.page.waitForTimeout(200);
        }

        await dateTile.waitFor({ state: 'visible', timeout: 10000 });
        await dateTile.click();
    }

    async selectDepartureDate(dateStr) {
        await this.selectDate(this.departureDateDisplay, dateStr);
    }

    async verifyPastDatesCannotBeSelected() {
        const beforeDepartureText = (await this.departureDateDisplay.innerText()).trim();
        await this.openCalendar(this.departureDateDisplay);

        await this.expect(this.calendarPrevMonthButton).toBeDisabled();
        const disabledCount = await this.disabledCalendarDates.count();
        this.expect(disabledCount).toBeGreaterThan(0);

        const pastDateTile = this.disabledCalendarDates.first();
        await this.expect(pastDateTile).toBeDisabled();
        await pastDateTile.click({ force: true });

        await this.expect(this.departureDateDisplay).toHaveText(beforeDepartureText);
    }

    async selectReturnDate(dateStr) {
        const trigger = (await this.returnDateTrigger.isVisible().catch(() => false))
            ? this.returnDateTrigger
            : this.returnDateDisplay;
        await this.selectDate(trigger, dateStr);
    }

    async selectPassengerCount(groupName, count) {
        await this.page
            .locator(`div.flex.flex-col:has(> div > p:text-is("${groupName}"))`)
            .first()
            .locator(`button[data-testid="${count}"]`)
            .click();
    }

    async openTravellersAndClass() {
        await this.scrollToElement(this.travellersDisplay);
        await this.travellersDisplay.click();
        await this.paxDoneButton.waitFor({ state: 'visible', timeout: 10000 });
    }

    async getAdultsOptions() {
        await this.openTravellersAndClass();
        const rawOptions = await this.adultsOptionButtons.allInnerTexts();
        return rawOptions.map(text => text.trim()).filter(Boolean);
    }

    async selectPassengersAndClass(adults = 1, children = 0, infants = 0, cabinClass = 'Economy') {
        await this.openTravellersAndClass();

        await this.selectPassengerCount('Adults', adults);
        if (children > 0) await this.selectPassengerCount('Children', children);
        if (infants > 0) await this.selectPassengerCount('Infants', infants);

        await this.page
            .locator('div.flex.gap-10 > div')
            .filter({ hasText: new RegExp(`^${cabinClass}$`) })
            .first()
            .click();
        await this.paxDoneButton.click();
    }

    async clickSearchButton() {
        await this.scrollToElement(this.searchButton);
        await this.searchButton.click();
    }

    async verifyFlightResults(expectedParams) {
        await this.page.waitForURL(/\/search\/result\/flight/i, {
            waitUntil: 'domcontentloaded',
            timeout: 30000,
        });

        const resultUrl = new URL(this.page.url());
        for (const [key, value] of Object.entries(expectedParams)) {
            this.expect(resultUrl.searchParams.get(key)).toBe(value);
        }

        await this.expect(this.page).toHaveTitle(/Flight Results/i, { timeout: 20000 });
        await this.expect(this.resultBookButton).toBeVisible({ timeout: 45000 });
        await this.expect(this.resultPricing).toContainText(/₹\s*[\d,]+/);
        await this.expect(this.resultTiming).toBeVisible();
    }

    async waitForSomeTime(seconds) {
        await this.page.waitForTimeout(seconds * 1000);
    }
}

module.exports = { FlightSearchPageActions };
