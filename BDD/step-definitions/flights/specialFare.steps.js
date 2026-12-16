import { Given, When, Then } from '@cucumber/cucumber';
import { readJsonData, readExcelSheet } from '../../../utils/dataReader.js';

const But = Then;

Given('the user opens the ixigo Flights search page', async function () {
    await this.specialFare.openFlightsPage();
});

When('the user selects and deselects the initial special fare from JSON test data', async function () {
    const { switchFares } = readJsonData('specialFareData.json');
    await this.specialFare.selectSpecialFare(switchFares.initial);
    await this.specialFare.verifySpecialFareSelected(switchFares.initial);
    await this.specialFare.deselectSpecialFare(switchFares.initial);
});

When('the user switches from the initial special fare to the next special fare from Excel test data', async function () {
    const rules = readExcelSheet('FareRules', 'specialFareData.xlsx')[0];
    await this.specialFare.selectSpecialFare(rules.initialFare);
    await this.specialFare.verifySpecialFareSelected(rules.initialFare);
    await this.specialFare.selectSpecialFare(rules.nextFare);
});

When('the user selects child passengers from JSON test data', async function () {
    const { childRestriction } = readJsonData('specialFareData.json');
    await this.specialFare.selectChildPassengers(childRestriction.childCount);
});

When('the user opens the Travellers & Class selector with default 1 Adult', async function () {
    await this.specialFare.openTravellersPopover();
});

Then('the user can select and verify all special fares from Excel sheet {string}', async function (sheetName) {
    const fareRows = readExcelSheet(sheetName, 'specialFareData.xlsx');
    this.expect(fareRows.length).toBeGreaterThan(0);
    for (const row of fareRows) {
        await this.specialFare.selectSpecialFare(row.name);
        await this.specialFare.verifySpecialFareSelected(row.name);
    }
});

Then('the initial special fare should no longer be selected', async function () {
    const { switchFares } = readJsonData('specialFareData.json');
    await this.specialFare.verifySpecialFareNotSelected(switchFares.initial);
});

Then('only the next special fare should remain selected', async function () {
    const rules = readExcelSheet('FareRules', 'specialFareData.xlsx')[0];
    await this.specialFare.verifySpecialFareSelected(rules.nextFare);
    await this.specialFare.verifySpecialFareNotSelected(rules.initialFare);
});

Then('selecting each Cabin Class from the data table should update the summary:', async function (dataTable) {
    for (const row of dataTable.hashes()) {
        await this.specialFare.selectCabinClassAndVerify(row.cabinClass, row.expectedSummary);
    }
});

But('the following special fares from the data table should be disabled and unselectable:', async function (dataTable) {
    for (const row of dataTable.hashes()) {
        await this.specialFare.verifySpecialFareDisabled(row.fareName);
    }
});

But('the following Infants options from the data table should be disabled:', async function (dataTable) {
    for (const row of dataTable.hashes()) {
        await this.specialFare.verifyInfantOptionDisabled(row.infantCount);
    }
});
