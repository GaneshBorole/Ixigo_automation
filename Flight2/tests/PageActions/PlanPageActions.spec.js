const { PlanPageObject } = require("../PageObjects/PlanPageObject.spec.js");

class PlanPageActions extends PlanPageObject {

    /**
     *
     * @param {import ('@playwright/test').Page} page
     * @param {import ('@playwright/test').Expect} expect
     *
     */
    constructor(page, expect) {
        super(page, expect);
    }

    async registerPlanPopupHandler() {
        await this.page.addLocatorHandler(this.popupIframe, async () => {
            if (await this.popupCloseButton.isVisible().catch(() => false)) {
                await this.popupCloseButton.click().catch(() => {});
            }
        });
    }

    async dismissPlanPopup() {
        if (await this.popupIframe.isVisible().catch(() => false)) {
            if (await this.popupCloseButton.isVisible().catch(() => false)) {
                await this.popupCloseButton.click({ timeout: 5000 }).catch(() => {});
            }
            await this.popupIframe.waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {});
        }
    }

    async openFlightsAndNavigateToPlan() {
        await this.registerPlanPopupHandler();
        await this.launchBrowserAndGotoURL("https://www.ixigo.com/flights");
        await this.loginButton.waitFor({ state: 'visible', timeout: 25000 });

        await this.scrollToElement(this.planSubmenuLink);
        await this.planSubmenuLink.click();
        await this.page.waitForURL(/\/plan/i, { waitUntil: 'domcontentloaded', timeout: 30000 });
        await this.destinationCards.first().waitFor({ state: 'visible', timeout: 25000 });
    }

    async openPlanPage() {
        await this.registerPlanPopupHandler();
        await this.launchBrowserAndGotoURL("https://www.ixigo.com/plan?ref=flight_web");
        await this.dismissPlanPopup();
        const loaded = await this.destinationCards
            .first()
            .waitFor({ state: 'visible', timeout: 20000 })
            .then(() => true)
            .catch(() => false);
        if (!loaded) {
            await this.page.reload({ waitUntil: 'domcontentloaded' });
            await this.dismissPlanPopup();
            await this.destinationCards.first().waitFor({ state: 'visible', timeout: 25000 });
        }
    }

    async verifyPlanInMoreMenuOnFlights() {
        await this.registerPlanPopupHandler();
        await this.launchBrowserAndGotoURL("https://www.ixigo.com/flights");
        await this.loginButton.waitFor({ state: 'visible', timeout: 25000 });
        await this.expect(this.moreMenuButton).toBeVisible();
        await this.expect(this.planSubmenuLink).toBeVisible();
        const href = await this.planSubmenuLink.getAttribute('href');
        this.expect(href).toContain('/plan');
    }

    async verifyPlanHeaderElementsVisible() {
        const headerElements = [
            this.planHeaderLogo,
            this.headerFlightsLink,
            this.headerHotelsLink,
            this.headerTrainsLink,
            this.headerBusesLink,
            this.headerOffersLink,
            this.headerCustomerServiceLink,
            this.loginButton,
        ];
        for (const el of headerElements) {
            await this.expect(el).toBeVisible();
        }
    }

    async verifyPlanHeaderAndSubNavCycle() {
        await this.verifyPlanHeaderElementsVisible();

        const routes = [
            { locator: this.headerFlightsLink, pattern: /\/flights/i },
            { locator: this.headerHotelsLink, pattern: /\/hotels/i },
            { locator: this.headerTrainsLink, pattern: /\/trains/i },
            { locator: this.headerBusesLink, pattern: /\/buses/i },
        ];
        for (const { locator, pattern } of routes) {
            await locator.click();
            await this.page.waitForURL(pattern, { waitUntil: 'domcontentloaded', timeout: 30000 });
            await this.page.goBack({ waitUntil: 'domcontentloaded', timeout: 30000 });
            await this.page.waitForURL(/\/plan/i, { waitUntil: 'domcontentloaded', timeout: 30000 });
            await this.destinationCards.first().waitFor({ state: 'visible', timeout: 20000 });
        }
    }

    async getTopDestinationCards(count = 3) {
        await this.destinationCards.first().waitFor({ state: 'visible', timeout: 10000 });
        const total = await this.destinationCards.count();
        const limit = Math.min(count, total);
        const cards = [];
        for (let i = 0; i < limit; i++) {
            const card = this.destinationCards.nth(i);
            cards.push({
                text: (await card.innerText()).replace(/\n+/g, ' | ').trim(),
                href: await card.getAttribute('href'),
            });
        }
        return cards;
    }

    async selectFromOrigin(partialText, cityOptionText, countryFilter = 'INDIA') {
        await this.dismissPlanPopup();
        await this.scrollToElement(this.fromFieldTrigger);
        await this.dismissPlanPopup();
        await this.fromFieldTrigger.click({ timeout: 15000 }).catch(async () => {
            await this.fromFieldTrigger.click({ force: true, timeout: 15000 });
        });
        await this.fromSearchInput.waitFor({ state: 'visible', timeout: 15000 });
        await this.fromSearchInput.click();
        await this.fromSearchInput.fill('');
        await this.page.waitForTimeout(150);
        await this.fromSearchInput.pressSequentially(partialText, { delay: 70 });

        const option = this.fromSuggestionsContainer
            .locator('div')
            .filter({ hasText: cityOptionText })
            .filter({ hasText: countryFilter })
            .first();

        const visibleFirstTry = await option
            .waitFor({ state: 'visible', timeout: 10000 })
            .then(() => true)
            .catch(() => false);
        if (!visibleFirstTry) {
            await this.fromSearchInput.fill('');
            await this.page.waitForTimeout(200);
            await this.fromSearchInput.pressSequentially(partialText, { delay: 90 });
            await option.waitFor({ state: 'visible', timeout: 15000 });
        }
        await option.click();
        await this.page.waitForTimeout(1000);
    }

    async clickPlanSearch() {
        if (await this.planSearchButton.isVisible().catch(() => false)) {
            await this.planSearchButton.click();
            await this.page.waitForTimeout(1000);
        }
    }

    async getListedMonths() {
        await this.travelMonthTrigger.click();
        await this.travelMonthDropdown.waitFor({ state: 'visible', timeout: 10000 });
        return this.travelMonthDropdown.locator('span').allInnerTexts();
    }

    async openTravelMonthDropdown() {
        await this.dismissPlanPopup();
        if (await this.travelMonthDropdown.isVisible().catch(() => false)) {
            return;
        }
        await this.scrollToElement(this.travelMonthTrigger);
        await this.dismissPlanPopup();
        await this.travelMonthTrigger.click({ timeout: 15000 }).catch(async () => {
            await this.travelMonthTrigger.click({ force: true, timeout: 15000 });
        });
        const openedFirst = await this.travelMonthDropdown
            .waitFor({ state: 'visible', timeout: 6000 })
            .then(() => true)
            .catch(() => false);
        if (!openedFirst && !(await this.travelMonthDropdown.isVisible().catch(() => false))) {
            await this.travelMonthTrigger.click({ timeout: 10000 });
            await this.travelMonthDropdown.waitFor({ state: 'visible', timeout: 10000 });
        }
    }

    async selectTravelMonth(monthName) {
        await this.openTravelMonthDropdown();
        const monthOption = this.travelMonthDropdown.locator(`span:text-is("${monthName}")`);
        const currentClass = (await monthOption.getAttribute('class')) ?? '';
        if (!currentClass.includes('border-selection-outline')) {
            await monthOption.click();
        } else if (await this.travelMonthDropdown.isVisible().catch(() => false)) {
            await this.filtersHeading.click();
        }
        await this.page.waitForTimeout(1200);
    }

    async toggleFilterChip(chipName) {
        const chip = this.page.locator(`[data-slot="chip"]:has-text("${chipName}")`).first();
        await this.scrollToElement(chip);
        await chip.click();
        await this.page.waitForTimeout(800);
        return chip;
    }

    async selectCategoryChip(categoryName) {
        const chip = this.page.locator(`div:has(> span:text-is("${categoryName}"))`).first();
        await this.scrollToElement(chip);
        await chip.click();
        await this.page.waitForTimeout(800);
        return chip;
    }

    async setSliderThumbValue(thumbIndex, targetValue) {
        const thumb = this.sliders.nth(thumbIndex);
        await this.scrollToElement(thumb);
        await thumb.focus();
        const current = Number.parseInt((await thumb.getAttribute('aria-valuenow')) ?? '0', 10);
        const diff = targetValue - current;
        const key = diff >= 0 ? 'ArrowRight' : 'ArrowLeft';
        for (let i = 0; i < Math.abs(diff); i++) {
            await this.page.keyboard.press(key);
        }
        await this.page.waitForTimeout(400);
    }

    async setBudgetRange(minStep, maxStep) {
        // Steps: 0=₹0, 1=₹1K, 2=₹5K, 3=₹10K, 4=₹20K, 5=₹50K, 6=₹1L+
        const currentMax = Number.parseInt((await this.sliders.nth(1).getAttribute('aria-valuenow')) ?? '6', 10);
        if (minStep > currentMax) {
            await this.setSliderThumbValue(1, maxStep);
            await this.setSliderThumbValue(0, minStep);
        } else {
            await this.setSliderThumbValue(0, minStep);
            await this.setSliderThumbValue(1, maxStep);
        }
    }

    async setTravelTimeRange(minHours, maxHours) {
        // Steps: 0..12 hr
        const currentMax = Number.parseInt((await this.sliders.nth(3).getAttribute('aria-valuenow')) ?? '12', 10);
        if (minHours > currentMax) {
            await this.setSliderThumbValue(3, maxHours);
            await this.setSliderThumbValue(2, minHours);
        } else {
            await this.setSliderThumbValue(2, minHours);
            await this.setSliderThumbValue(3, maxHours);
        }
    }

    async clickClearAllFilters() {
        await this.scrollToElement(this.clearAllButton);
        await this.clearAllButton.click();
        await this.page.waitForTimeout(800);
    }

    async countFromOriginMatches(partialText, cityOptionText, countryFilter = 'INDIA') {
        await this.scrollToElement(this.fromFieldTrigger);
        await this.fromFieldTrigger.click();
        await this.fromSearchInput.waitFor({ state: 'visible', timeout: 10000 });
        await this.fromSearchInput.click();
        await this.fromSearchInput.fill('');
        if (partialText) {
            await this.fromSearchInput.pressSequentially(partialText, { delay: 50 });
        }
        await this.page.waitForTimeout(600);

        const matches = this.fromSuggestionsContainer
            .locator('div')
            .filter({ hasText: cityOptionText })
            .filter({ hasText: countryFilter });
        return await matches.count();
    }

    async hasTravelMonthOption(monthName) {
        await this.openTravelMonthDropdown();
        const count = await this.travelMonthDropdown.locator(`span:text-is("${monthName}")`).count();
        if (await this.filtersHeading.isVisible().catch(() => false)) {
            await this.filtersHeading.click();
        }
        return count > 0;
    }
}

module.exports = { PlanPageActions };
