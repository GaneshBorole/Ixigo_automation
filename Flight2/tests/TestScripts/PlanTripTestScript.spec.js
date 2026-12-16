const { test, expect } = require('@playwright/test');
const { PlanPageActions } = require('../PageActions/PlanPageActions.spec.js');
const { CommonUtils } = require('../../utils/CommonUtils.js');

const planData = CommonUtils.loadTestData('planTripData.json');

test.describe('TC_PlanTrip_01 - Plan Trip Navigation & Filter Test', () => {
    test('TC_PlanTrip_01_01 - Verify the Plan option in the header More menu on Flights page', async ({ page }) => {
        test.setTimeout(90000);

        const planPage = new PlanPageActions(page, expect);
        await planPage.verifyPlanInMoreMenuOnFlights();
        await expect(page).toHaveURL(/\/flights/i);
    });

    test('TC_PlanTrip_01_02 - Verify navigation from Flights to the Plan page', async ({ page }) => {
        test.setTimeout(90000);

        const planPage = new PlanPageActions(page, expect);
        await planPage.openFlightsAndNavigateToPlan();
        await expect(page).toHaveURL(/\/plan(\?ref=flight_(web|mweb))?/i);
        await expect(page).toHaveTitle(new RegExp(planData.expectedTitlePattern, 'i'));
        const cards = await planPage.getTopDestinationCards(3);
        expect(cards.length).toBeGreaterThan(0);
    });

    test('TC_PlanTrip_01_03 - Verify the Plan page header elements are visible', async ({ page }) => {
        test.setTimeout(90000);

        const planPage = new PlanPageActions(page, expect);
        await planPage.openPlanPage();
        await expect(page).toHaveURL(/\/plan/i);
        await planPage.verifyPlanHeaderElementsVisible();
    });

    test('TC_PlanTrip_01_04 - Verify the default From location on Plan page', async ({ page }) => {
        test.setTimeout(90000);

        const planPage = new PlanPageActions(page, expect);
        await planPage.openPlanPage();
        await expect(planPage.fromFieldTrigger).toBeVisible();
        const defaultFrom = (await planPage.fromFieldTrigger.innerText()).replace(/\s+/g, ' ').trim();
        expect(defaultFrom.length).toBeGreaterThan(0);
        await expect(planPage.fromFieldTrigger).toContainText(/From/i);
    });

    test('TC_PlanTrip_01_05 - Verify selecting Pune in From updates the destination cards', async ({ page }) => {
        test.setTimeout(90000);

        const planPage = new PlanPageActions(page, expect);
        await planPage.openPlanPage();
        await planPage.selectFromOrigin(planData.originQuery, planData.originCity, planData.originCountry);
        await expect(planPage.fromFieldTrigger).toContainText(new RegExp(planData.originCity, 'i'));
        const puneCards = await planPage.getTopDestinationCards(3);
        expect(puneCards.length).toBe(3);
        expect(puneCards[0].href).toContain(`origin=${planData.originCity}`);
    });

    test('TC_PlanTrip_01_06 - Verify the Travel month December filter and Search on Plan page', async ({ page }) => {
        test.setTimeout(90000);

        const planPage = new PlanPageActions(page, expect);
        await planPage.openPlanPage();
        await planPage.selectTravelMonth(planData.travelMonth);
        await planPage.clickPlanSearch();
        await expect(planPage.travelMonthTrigger).toContainText(new RegExp(planData.travelMonth, 'i'));
        const cards = await planPage.getTopDestinationCards(3);
        expect(cards.length).toBeGreaterThan(0);
    });
});
