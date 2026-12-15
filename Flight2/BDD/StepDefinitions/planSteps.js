import { Given, When, Then } from '@cucumber/cucumber';
import { PlanPageActions } from '../../tests/PageAction/PlanTripPageAction.js';
import csvReaderPkg from '../../utils/CsvReader.js';
import jsonReaderPkg from '../../utils/JsonReader.js';
import dataModelsPkg from '../../utils/DataModels.js';

const { CsvReader } = csvReaderPkg;
const { JsonReader } = jsonReaderPkg;
const { PlanData } = dataModelsPkg;

const SCENARIO4_CSV = 'BDD/TestData/plan_data.csv';
const SCENARIO4_JSON = 'BDD/TestData/plan_data.json';

Given('the user navigates from Flights to the Plan page', async function () {
    this.planPage = new PlanPageActions(this.page, this.expect);
    await this.planPage.openFlightsAndNavigateToPlan();
});

Given('the user opens the Plan page directly', async function () {
    this.planPage = new PlanPageActions(this.page, this.expect);
    await this.planPage.openPlanPage();
});

Then('the Plan page title should contain {string}', async function (expectedTitle) {
    await this.expect(this.page).toHaveTitle(new RegExp(expectedTitle, 'i'));
});

Then('all Plan page header elements should be visible and navigating Flights, Hotels, Trains and Buses returns to Plan', async function () {
    await this.planPage.verifyPlanHeaderAndSubNavCycle();
});

Then('the default From origin and first 3 destination cards should be visible', async function () {
    await this.expect(this.planPage.fromFieldTrigger).toBeVisible();
    this.initialPlanCards = await this.planPage.getTopDestinationCards(3);
    this.expect(this.initialPlanCards.length).toBe(3);
});

When('the user changes Plan From origin to {string} selecting {string} in {string}', async function (partialText, cityOption, country) {
    await this.planPage.selectFromOrigin(partialText, cityOption, country);
    this.latestPlanCards = await this.planPage.getTopDestinationCards(3);
});

Then('the first destination card should link to {string} with origin {string}', async function (pathPart, originName) {
    await this.planPage.destinationCards.first().hover();
    this.expect(this.latestPlanCards[0].href).toContain(pathPart);
    this.expect(this.latestPlanCards[0].href).toContain(`origin=${originName}`);
    this.punePlanCards = this.latestPlanCards;
});

Then('the updated destination cards should reflect origin {string}', async function (originName) {
    this.expect(this.latestPlanCards.length).toBe(3);
    this.expect(this.latestPlanCards[0].href).toMatch(new RegExp(`origin=.*${originName}`, 'i'));
    this.expect(this.latestPlanCards.map(c => c.text)).not.toEqual(this.punePlanCards.map(c => c.text));
});

When('the user checks all 12 listed months and selects {string}', async function (monthName) {
    const months = await this.planPage.getListedMonths();
    this.expect(months.length).toBe(12);
    this.expect(months).toContain(monthName);
    await this.planPage.selectTravelMonth(monthName);
    this.marchCards = await this.planPage.getTopDestinationCards(3);
    this.expect(this.marchCards.length).toBeGreaterThan(0);
});

When('the user clicks the first destination card on Plan', async function () {
    this.clickedCardHref = this.marchCards[0].href;
    await this.planPage.destinationCards.first().click();
    await this.page.waitForURL(/\/plan\/[a-z0-9-]+/i, { waitUntil: 'domcontentloaded', timeout: 30000 });
});

Then('the destination detail page should display a matching URL and heading', async function () {
    this.expect(this.page.url()).toContain(this.clickedCardHref.split('?')[0]);
    await this.expect(this.planPage.destinationHeading).toBeVisible({ timeout: 20000 });
    const headingText = (await this.planPage.destinationHeading.innerText()).trim();
    this.expect(headingText.length).toBeGreaterThan(0);
});

When('the user clicks browser Back from the destination page', async function () {
    await this.page.goBack({ waitUntil: 'domcontentloaded', timeout: 30000 });
});

Then('the user should return to the Plan page', async function () {
    await this.expect(this.page).toHaveURL(/\/plan/i);
    await this.expect(this.planPage.destinationCards.first()).toBeVisible({ timeout: 20000 });
});

Then('the Popular filter section should be visible', async function () {
    await this.planPage.scrollToElement(this.planPage.filtersHeading);
    await this.expect(this.planPage.popularSectionHeading).toBeVisible();
});

When('the user selects the {string} filter chip', async function (chipName) {
    const chip = await this.planPage.toggleFilterChip(chipName);
    await this.expect(chip).toHaveClass(/v-selection-outline/);
});

Then('all displayed destination cards should be outside {string}', async function (country) {
    const cards = await this.planPage.getTopDestinationCards(6);
    this.expect(cards.length).toBeGreaterThan(0);
    for (const card of cards) {
        this.expect(card.text).not.toContain(`• ${country}`);
    }
});

When('the user deselects {string} and selects {string}', async function (oldChip, newChip) {
    await this.planPage.toggleFilterChip(oldChip);
    const chip = await this.planPage.toggleFilterChip(newChip);
    await this.expect(chip).toHaveClass(/v-selection-outline/);
});

Then('all displayed destination cards should be within {string}', async function (country) {
    const cards = await this.planPage.getTopDestinationCards(6);
    this.expect(cards.length).toBeGreaterThan(0);
    for (const card of cards) {
        this.expect(card.text).toContain(`• ${country}`);
    }
});

When('the user deselects {string}, selects {string}, and then deselects {string}', async function (firstChip, secondChip, thirdChip) {
    await this.planPage.toggleFilterChip(firstChip);
    const activeChip = await this.planPage.toggleFilterChip(secondChip);
    await this.expect(activeChip).toHaveClass(/v-selection-outline/);
    this.toggledChip = await this.planPage.toggleFilterChip(thirdChip);
});

Then('the {string} filter chip should be deselected', async function (_chipName) {
    await this.expect(this.toggledChip).toHaveClass(/v-neutral-outline/);
});

When('the user sets Budget slider from step {int} to {int} and Travel time slider from {int} to {int}', async function (bMin, bMax, tMin, tMax) {
    await this.planPage.setBudgetRange(bMin, bMax);
    await this.expect(this.planPage.sliders.nth(0)).toHaveAttribute('aria-valuenow', String(bMin));
    await this.expect(this.planPage.sliders.nth(1)).toHaveAttribute('aria-valuenow', String(bMax));
    await this.planPage.setTravelTimeRange(tMin, tMax);
    await this.expect(this.planPage.sliders.nth(2)).toHaveAttribute('aria-valuenow', String(tMin));
    await this.expect(this.planPage.sliders.nth(3)).toHaveAttribute('aria-valuenow', String(tMax));
});

When('the user toggles each Weather & AQI option one by one', async function () {
    const weatherOptions = ['Rain', 'No Rain', 'Snow', 'Pollution Free', 'Colder', 'Warmer'];
    for (const opt of weatherOptions) {
        const chip = await this.planPage.toggleFilterChip(opt);
        await this.expect(chip).toHaveClass(/v-selection-outline/);
        await this.planPage.toggleFilterChip(opt);
        await this.expect(chip).toHaveClass(/v-neutral-outline/);
    }
});

When('the user selects the {string} category chip', async function (categoryName) {
    const chip = await this.planPage.selectCategoryChip(categoryName);
    await this.expect(chip).toHaveClass(/border-selection-outline/);
});

Then('filtered destination cards should be displayed', async function () {
    const count = await this.planPage.destinationCards.count();
    this.expect(count).toBeGreaterThan(0);
});

When('the user clicks {string} on Plan filters', async function (_btn) {
    await this.planPage.clickClearAllFilters();
});

Then('the Budget and Travel time sliders should reset to defaults', async function () {
    await this.expect(this.planPage.sliders.nth(0)).toHaveAttribute('aria-valuenow', '0');
    await this.expect(this.planPage.sliders.nth(1)).toHaveAttribute('aria-valuenow', '6');
    await this.expect(this.planPage.sliders.nth(2)).toHaveAttribute('aria-valuenow', '0');
    await this.expect(this.planPage.sliders.nth(3)).toHaveAttribute('aria-valuenow', '12');
});

When('the user applies conflicting filters Domestic, Visa-free, Budget 0-1K, Travel time 0-1hr, Snow, and Beaches', async function () {
    await this.planPage.toggleFilterChip('Domestic');
    await this.planPage.toggleFilterChip('Visa-free');
    await this.planPage.setBudgetRange(0, 1);
    await this.planPage.setTravelTimeRange(0, 1);
    await this.planPage.toggleFilterChip('Snow');
    await this.planPage.selectCategoryChip('Beaches');
});

Then('the empty destinations message should be visible', async function () {
    await this.expect(this.planPage.noDestinationsMessage).toBeVisible({ timeout: 10000 });
    this.expect(await this.planPage.destinationCards.count()).toBe(0);
});

When('the user relaxes filters and clicks {string}', async function (_btn) {
    await this.planPage.toggleFilterChip('Snow');
    await this.planPage.setBudgetRange(0, 6);
    await this.planPage.setTravelTimeRange(0, 12);
    await this.planPage.toggleFilterChip('Visa-free');
    await this.expect(this.planPage.destinationCards.first()).toBeVisible({ timeout: 15000 });
    await this.planPage.clickClearAllFilters();
});

Then('destination cards should be displayed again with sliders reset', async function () {
    await this.expect(this.planPage.destinationCards.first()).toBeVisible({ timeout: 15000 });
    await this.expect(this.planPage.sliders.nth(1)).toHaveAttribute('aria-valuenow', '6');
    await this.expect(this.planPage.sliders.nth(3)).toHaveAttribute('aria-valuenow', '12');
});

async function runPositivePlan(world, record) {
    if (record.mode === 'origin') {
        await world.planPage.selectFromOrigin(record.originQuery, record.originCity, record.originCountry || 'INDIA');
        const cards = await world.planPage.getTopDestinationCards(3);
        world.expect(cards.length).toBeGreaterThan(0);
        world.expect(cards[0].href).toMatch(new RegExp(`origin=.*${record.originCity}`, 'i'));
        return;
    }

    if (record.travelMonth) {
        await world.planPage.selectTravelMonth(record.travelMonth);
    }
    if (record.popularChip) {
        const chip = await world.planPage.toggleFilterChip(record.popularChip);
        await world.expect(chip).toHaveClass(/v-selection-outline/);
    }
    await world.planPage.setBudgetRange(Number(record.budgetMin), Number(record.budgetMax));
    await world.planPage.setTravelTimeRange(Number(record.timeMin), Number(record.timeMax));
    if (record.weatherChip) {
        const weatherChip = await world.planPage.toggleFilterChip(record.weatherChip);
        await world.expect(weatherChip).toHaveClass(/v-selection-outline/);
    }
    if (record.categoryChip) {
        const categoryChip = await world.planPage.selectCategoryChip(record.categoryChip);
        await world.expect(categoryChip).toHaveClass(/border-selection-outline/);
    }
    world.expect(await world.planPage.destinationCards.count()).toBeGreaterThan(0);
}

async function runNegativePlan(world, record) {
    if (record.mode === 'invalid_origin') {
        const matchCount = await world.planPage.countFromOriginMatches(
            record.originQuery,
            record.originCity,
            record.originCountry || 'INDIA'
        );
        world.expect(matchCount).toBe(0);
        return;
    }

    if (record.popularChip) {
        await world.planPage.toggleFilterChip(record.popularChip);
    }
    await world.planPage.setBudgetRange(Number(record.budgetMin), Number(record.budgetMax));
    await world.planPage.setTravelTimeRange(Number(record.timeMin), Number(record.timeMax));
    if (record.weatherChip) {
        await world.planPage.toggleFilterChip(record.weatherChip);
    }
    if (record.categoryChip) {
        await world.planPage.selectCategoryChip(record.categoryChip);
    }
    await world.expect(world.planPage.noDestinationsMessage).toBeVisible({ timeout: 10000 });
    world.expect(await world.planPage.destinationCards.count()).toBe(0);
}

Then('positive Plan discovery should succeed for CSV test case {string}', async function (testCaseId) {
    this.dataRowIndex = testCaseId;
    const record = new PlanData(CsvReader.getRowByTestCaseId(SCENARIO4_CSV, testCaseId));
    await runPositivePlan(this, record);
});

Then('negative Plan validation should show expected empty state for CSV test case {string}', async function (testCaseId) {
    this.dataRowIndex = testCaseId;
    const record = new PlanData(CsvReader.getRowByTestCaseId(SCENARIO4_CSV, testCaseId));
    await runNegativePlan(this, record);
});

Then('positive Plan discovery should succeed for JSON test case {string}', async function (testCaseId) {
    this.dataRowIndex = testCaseId;
    const record = JsonReader.getRecordByTestCaseId(SCENARIO4_JSON, testCaseId, PlanData);
    await runPositivePlan(this, record);
});

Then('negative Plan validation should show expected empty state for JSON test case {string}', async function (testCaseId) {
    this.dataRowIndex = testCaseId;
    const record = JsonReader.getRecordByTestCaseId(SCENARIO4_JSON, testCaseId, PlanData);
    await runNegativePlan(this, record);
});

Then('the Plan destination card should reflect origin {string}', async function (city) {
    this.dataRowIndex = `origin_${city}`;
    this.expect(this.latestPlanCards.length).toBeGreaterThan(0);
    this.expect(this.latestPlanCards[0].href).toMatch(new RegExp(`origin=.*${city}`, 'i'));
});

Then(
    'searching Plan From origin {string} for {string} in {string} should yield 0 suggestions',
    async function (invalidQuery, cityMatch, country) {
        this.dataRowIndex = `invalid_origin_${cityMatch}`;
        const matchCount = await this.planPage.countFromOriginMatches(invalidQuery, cityMatch, country);
        this.expect(matchCount).toBe(0);
    }
);
