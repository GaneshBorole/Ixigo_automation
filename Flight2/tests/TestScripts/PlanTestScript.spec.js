const { test, expect } = require('@playwright/test');
const { PlanPageActions } = require('../PageActions/PlanPageActions.spec.js');

test.describe('Plan Page Test', () => {
    test('TC_Plan_01 - Navigate to Plan from Flights, check title, header elements and header links', async ({ page }) => {
        test.setTimeout(120000);

        const planPage = new PlanPageActions(page, expect);

        // 1. Look at the header on the Flights page & 2. Click "Plan"
        // 3. Wait for the page to load fully
        await planPage.openFlightsAndNavigateToPlan();
        await expect(page).toHaveURL(/\/plan/i);

        // 4. Read the browser tab title
        await expect(page).toHaveTitle(/Trip Planner AI/i);

        // 5. Check each header element on the Plan page
        // 6. Click Flights, Hotels, Trains and Buses one by one and return to Plan
        await planPage.verifyPlanHeaderAndSubNavCycle();
    });

    test('TC_Plan_02 - Change From origin to Pune and Delhi, compare cards and hover link', async ({ page }) => {
        test.setTimeout(90000);

        const planPage = new PlanPageActions(page, expect);
        await planPage.openPlanPage();

        // 1. Observe the From field without typing
        await expect(planPage.fromFieldTrigger).toBeVisible();
        const initialFrom = (await planPage.fromFieldTrigger.innerText()).replace(/\s+/g, ' ').trim();
        expect(initialFrom.length).toBeGreaterThan(0);

        // 2. Note the first three destination cards and their prices
        const initialCards = await planPage.getTopDestinationCards(3);
        expect(initialCards.length).toBe(3);

        // 3. Click the From field, clear it and type "Pun"
        // 4. Select "Pune" from the suggestions
        await planPage.selectFromOrigin("Pun", "Pune", "INDIA");
        await expect(planPage.fromFieldTrigger).toContainText(/Pune/i);

        // 5. Check refreshed cards & 6. Hover over a card to check its link
        const puneCards = await planPage.getTopDestinationCards(3);
        expect(puneCards.length).toBe(3);
        await planPage.destinationCards.first().hover();
        expect(puneCards[0].href).toContain('/plan/');
        expect(puneCards[0].href).toContain('origin=Pune');

        // 7. Repeat with "Delhi"
        await planPage.selectFromOrigin("Delhi", "Delhi", "INDIA");
        await expect(planPage.fromFieldTrigger).toContainText(/Delhi/i);
        const delhiCards = await planPage.getTopDestinationCards(3);
        expect(delhiCards.length).toBe(3);
        expect(delhiCards[0].href).toMatch(/origin=.*Delhi/i);
        expect(delhiCards.map(c => c.text)).not.toEqual(puneCards.map(c => c.text));
    });

    test('TC_Plan_03 - Select Travel month March, open first card, verify URL/heading and Back', async ({ page }) => {
        test.setTimeout(90000);

        const planPage = new PlanPageActions(page, expect);
        await planPage.openPlanPage();

        const defaultCards = await planPage.getTopDestinationCards(3);
        expect(defaultCards.length).toBeGreaterThan(0);

        // 1. Click the Travel month field and check the months listed
        const months = await planPage.getListedMonths();
        expect(months.length).toBe(12);
        expect(months).toContain('March');

        // 2. Select "March"
        await planPage.selectTravelMonth('March');
        await expect(planPage.travelMonthTrigger).toContainText(/march/i);

        // 3. Compare cards and prices with the default month
        const marchCards = await planPage.getTopDestinationCards(3);
        expect(marchCards.length).toBeGreaterThan(0);

        // 4. Click the first destination card
        const firstHref = marchCards[0].href;
        await planPage.destinationCards.first().click();
        await page.waitForURL(/\/plan\/[a-z0-9-]+/i, { waitUntil: 'domcontentloaded', timeout: 30000 });

        // 5. Check the URL and heading of the opened page
        expect(page.url()).toContain(firstHref.split('?')[0]);
        await expect(planPage.destinationHeading).toBeVisible({ timeout: 20000 });
        const headingText = (await planPage.destinationHeading.innerText()).trim();
        expect(headingText.length).toBeGreaterThan(0);

        // 6. Click the browser Back button
        await page.goBack({ waitUntil: 'domcontentloaded', timeout: 30000 });
        await expect(page).toHaveURL(/\/plan/i);
        await expect(planPage.destinationCards.first()).toBeVisible({ timeout: 20000 });
    });

    test('TC_Plan_04 - Verify Popular, International, Domestic, and Visa-free filters', async ({ page }) => {
        test.setTimeout(90000);

        const planPage = new PlanPageActions(page, expect);
        await planPage.openPlanPage();

        // 1. Scroll to Filters and verify Popular filter section
        await planPage.scrollToElement(planPage.filtersHeading);
        await expect(planPage.popularSectionHeading).toBeVisible();

        // 2. Select "International" and 3. Check every card is outside origin's country (INDIA)
        const intlChip = await planPage.toggleFilterChip('International');
        await expect(intlChip).toHaveClass(/v-selection-outline/);
        const intlCards = await planPage.getTopDestinationCards(6);
        expect(intlCards.length).toBeGreaterThan(0);
        for (const card of intlCards) {
            expect(card.text).not.toContain('• INDIA');
        }

        // Deselect International, 4. Select "Domestic" and check every card is within INDIA
        await planPage.toggleFilterChip('International');
        await expect(intlChip).toHaveClass(/v-neutral-outline/);

        const domChip = await planPage.toggleFilterChip('Domestic');
        await expect(domChip).toHaveClass(/v-selection-outline/);
        const domCards = await planPage.getTopDestinationCards(6);
        expect(domCards.length).toBeGreaterThan(0);
        for (const card of domCards) {
            expect(card.text).toContain('• INDIA');
        }

        // 5. Select "Visa-free" and check the cards
        await planPage.toggleFilterChip('Domestic');
        const visaChip = await planPage.toggleFilterChip('Visa-free');
        await expect(visaChip).toHaveClass(/v-selection-outline/);
        const visaCards = await planPage.getTopDestinationCards(4);
        expect(visaCards.length).toBeGreaterThan(0);

        // 6. Deselect the active filter
        await planPage.toggleFilterChip('Visa-free');
        await expect(visaChip).toHaveClass(/v-neutral-outline/);
    });

    test('TC_Plan_05 - Verify Budget slider, Travel time slider, Weather & AQI, Beaches chip and Clear All', async ({ page }) => {
        test.setTimeout(120000);

        const planPage = new PlanPageActions(page, expect);
        await planPage.openPlanPage();

        // 1. Set Budget slider from ₹5K (step 2) to ₹20K (step 4) and check card prices
        await planPage.setBudgetRange(2, 4);
        await expect(planPage.sliders.nth(0)).toHaveAttribute('aria-valuenow', '2');
        await expect(planPage.sliders.nth(1)).toHaveAttribute('aria-valuenow', '4');
        const budgetCards = await planPage.getTopDestinationCards(4);
        expect(budgetCards.length).toBeGreaterThan(0);

        // 2. Set Travel time slider to 0 - 5 hr and check cards
        await planPage.setTravelTimeRange(0, 5);
        await expect(planPage.sliders.nth(2)).toHaveAttribute('aria-valuenow', '0');
        await expect(planPage.sliders.nth(3)).toHaveAttribute('aria-valuenow', '5');

        // 3. Select each Weather & AQI option one by one
        const weatherOptions = ['Rain', 'No Rain', 'Snow', 'Pollution Free', 'Colder', 'Warmer'];
        for (const opt of weatherOptions) {
            const chip = await planPage.toggleFilterChip(opt);
            await expect(chip).toHaveClass(/v-selection-outline/);
            await planPage.toggleFilterChip(opt);
            await expect(chip).toHaveClass(/v-neutral-outline/);
        }

        // 4. Select "Beaches" from the category chips
        const beachesChip = await planPage.selectCategoryChip('Beaches');
        await expect(beachesChip).toHaveClass(/border-selection-outline/);

        // 5. With Budget, Travel time and Beaches applied together, check the list
        const combinedCount = await planPage.destinationCards.count();
        expect(combinedCount).toBeGreaterThan(0);

        // 6. Click "Clear All"
        await planPage.clickClearAllFilters();
        await expect(planPage.sliders.nth(0)).toHaveAttribute('aria-valuenow', '0');
        await expect(planPage.sliders.nth(1)).toHaveAttribute('aria-valuenow', '6');
        await expect(planPage.sliders.nth(2)).toHaveAttribute('aria-valuenow', '0');
        await expect(planPage.sliders.nth(3)).toHaveAttribute('aria-valuenow', '12');
    });

    test('TC_Plan_06 - Verify conflicting filters show empty state, relaxing one filter updates, and Clear All resets', async ({ page }) => {
        test.setTimeout(90000);

        const planPage = new PlanPageActions(page, expect);
        await planPage.openPlanPage();

        // 1. Select Domestic and Visa-free
        await planPage.toggleFilterChip('Domestic');
        await planPage.toggleFilterChip('Visa-free');

        // 2. Set Budget to ₹0 - ₹1K (step 0 to 1)
        await planPage.setBudgetRange(0, 1);

        // 3. Set Travel time to lowest range (0 - 1hr)
        await planPage.setTravelTimeRange(0, 1);

        // 4. Select Snow under Weather & AQI
        await planPage.toggleFilterChip('Snow');

        // 5. Select Beaches from the category chips
        await planPage.selectCategoryChip('Beaches');
        await expect(planPage.noDestinationsMessage).toBeVisible({ timeout: 10000 });
        expect(await planPage.destinationCards.count()).toBe(0);

        // 6. Change one filter (relax Budget max to ₹1L+ and deselect Snow) and observe the page
        await planPage.toggleFilterChip('Snow');
        await planPage.setBudgetRange(0, 6);
        await planPage.setTravelTimeRange(0, 12);
        await planPage.toggleFilterChip('Visa-free');
        await expect(planPage.destinationCards.first()).toBeVisible({ timeout: 15000 });

        // 7. Click "Clear All"
        await planPage.clickClearAllFilters();
        await expect(planPage.destinationCards.first()).toBeVisible({ timeout: 15000 });
        await expect(planPage.sliders.nth(1)).toHaveAttribute('aria-valuenow', '6');
        await expect(planPage.sliders.nth(3)).toHaveAttribute('aria-valuenow', '12');
    });
});
