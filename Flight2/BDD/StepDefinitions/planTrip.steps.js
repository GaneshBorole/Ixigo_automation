import { When, Then } from '@cucumber/cucumber';
import { PlanPageActions } from '../../tests/PageAction/PlanTripPageAction.js';
import csvReaderPkg from '../../utils/CsvReader.js';
import jsonReaderPkg from '../../utils/JsonReader.js';
import dataModelsPkg from '../../utils/DataModels.js';

const { CsvReader } = csvReaderPkg;
const { JsonReader } = jsonReaderPkg;
const { PlanTripData } = dataModelsPkg;

const SCENARIO5_CSV = 'BDD/TestData/plantrip_data.csv';
const SCENARIO5_JSON = 'BDD/TestData/plantrip_data.json';

When('the user checks the header More menu on the Flights page', async function () {
    this.planPage = new PlanPageActions(this.page, this.expect);
    await this.planPage.verifyPlanInMoreMenuOnFlights();
});

Then('the Plan option should be visible and point to the Plan page', async function () {
    await this.expect(this.page).toHaveURL(/\/flights/i);
    await this.expect(this.planPage.planSubmenuLink).toBeVisible();
});

Then('destination cards should be displayed on the Plan page', async function () {
    const cards = await this.planPage.getTopDestinationCards(3);
    this.expect(cards.length).toBeGreaterThan(0);
});

Then('all Plan page header elements should be visible', async function () {
    await this.planPage.verifyPlanHeaderElementsVisible();
});

Then('the default From field on Plan should display a populated location', async function () {
    await this.expect(this.planPage.fromFieldTrigger).toBeVisible();
    const text = (await this.planPage.fromFieldTrigger.innerText()).replace(/\s+/g, ' ').trim();
    this.expect(text.length).toBeGreaterThan(0);
    await this.expect(this.planPage.fromFieldTrigger).toContainText(/From/i);
});

When('the user selects Travel month {string} and clicks Plan Search', async function (monthName) {
    await this.planPage.selectTravelMonth(monthName);
    await this.planPage.clickPlanSearch();
});

Then('Travel month should show {string} and destination cards should be displayed', async function (monthName) {
    await this.expect(this.planPage.travelMonthTrigger).toContainText(new RegExp(monthName, 'i'));
    const cards = await this.planPage.getTopDestinationCards(3);
    this.expect(cards.length).toBeGreaterThan(0);
});

async function runPositivePlanTrip(world, record) {
    if (record.mode === 'month_search') {
        await world.planPage.selectTravelMonth(record.travelMonth);
        await world.planPage.clickPlanSearch();
        await world.expect(world.planPage.travelMonthTrigger).toContainText(new RegExp(record.travelMonth, 'i'));
        const cards = await world.planPage.getTopDestinationCards(3);
        world.expect(cards.length).toBeGreaterThan(0);
        return;
    }

    await world.planPage.selectFromOrigin(record.originQuery, record.originCity, record.originCountry || 'INDIA');
    const cards = await world.planPage.getTopDestinationCards(3);
    world.expect(cards.length).toBeGreaterThan(0);
    world.expect(cards[0].href).toMatch(new RegExp(`origin=.*${record.originCity}`, 'i'));
}

async function verifyEmptyOriginRetainsDefault(world, query = '') {
    await world.planPage.scrollToElement(world.planPage.fromFieldTrigger);
    const initialFromText = (await world.planPage.fromFieldTrigger.innerText()).trim();
    await world.planPage.fromFieldTrigger.click();
    await world.planPage.fromSearchInput.waitFor({ state: 'visible', timeout: 10000 });
    await world.planPage.fromSearchInput.fill(query);
    await world.expect(world.planPage.fromSearchInput).toHaveValue('');
    await world.planPage.filtersHeading.click().catch(() => {});
    const afterFromText = (await world.planPage.fromFieldTrigger.innerText()).trim();
    world.expect(afterFromText).toBe(initialFromText);
}

async function runNegativePlanTrip(world, record) {
    if (record.mode === 'boundary_month') {
        const exists = await world.planPage.hasTravelMonthOption(record.travelMonth);
        world.expect(exists).toBe(false);
        return;
    }

    if (record.mode === 'empty_origin') {
        await verifyEmptyOriginRetainsDefault(world, record.originQuery || '');
        return;
    }

    const matchCount = await world.planPage.countFromOriginMatches(
        record.originQuery,
        record.originCity,
        record.originCountry || 'INDIA'
    );
    world.expect(matchCount).toBe(0);
}

Then('positive Plan Trip flow should succeed for CSV test case {string}', async function (testCaseId) {
    this.dataRowIndex = testCaseId;
    const record = new PlanTripData(CsvReader.getRowByTestCaseId(SCENARIO5_CSV, testCaseId));
    await runPositivePlanTrip(this, record);
});

Then('negative Plan Trip validation should block CSV test case {string}', async function (testCaseId) {
    this.dataRowIndex = testCaseId;
    const record = new PlanTripData(CsvReader.getRowByTestCaseId(SCENARIO5_CSV, testCaseId));
    await runNegativePlanTrip(this, record);
});

Then('positive Plan Trip flow should succeed for JSON test case {string}', async function (testCaseId) {
    this.dataRowIndex = testCaseId;
    const record = JsonReader.getRecordByTestCaseId(SCENARIO5_JSON, testCaseId, PlanTripData);
    await runPositivePlanTrip(this, record);
});

Then('negative Plan Trip validation should block JSON test case {string}', async function (testCaseId) {
    this.dataRowIndex = testCaseId;
    const record = JsonReader.getRecordByTestCaseId(SCENARIO5_JSON, testCaseId, PlanTripData);
    await runNegativePlanTrip(this, record);
});

Then('Travel month option {string} should not exist on Plan Trip', async function (invalidMonth) {
    this.dataRowIndex = `month_${invalidMonth}`;
    const exists = await this.planPage.hasTravelMonthOption(invalidMonth);
    this.expect(exists).toBe(false);
});

Then('empty From origin input on Plan Trip should retain default location', async function () {
    this.dataRowIndex = 'empty_origin_static';
    await verifyEmptyOriginRetainsDefault(this, '');
});
