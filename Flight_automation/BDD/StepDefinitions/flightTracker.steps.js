import { Given, When, Then } from '@cucumber/cucumber';
import { readJsonData, readExcelSheet } from '../../TestData/dataReader.js';

const But = Then;

Given('the user is on the ixigo Flight Status page', async function () {
    await this.flightTracker.openFlightStatusPage();
});

When('the user clicks the top navigation vertical from JSON test data', async function () {
    const { navVertical } = readJsonData('flightTrackerData.json');
    await this.flightTracker.openLinkAndVerifyUrl(navVertical.name, navVertical.expectedUrlRegex);
});

When('the user switches to the Route tab and clicks Search with empty airports', async function () {
    await this.flightTracker.switchToRouteTab();
    await this.flightTracker.clickSearchWithEmptyRoute();
});

When('the user attempts route search with invalid departure inputs from data table:', async function (dataTable) {
    const { expected } = readJsonData('flightTrackerData.json');
    for (const row of dataTable.hashes()) {
        await this.flightTracker.searchInvalidDepartureOnRoute(row.invalidDeparture);
        await this.expect(this.page).toHaveURL(new RegExp(expected.flightStatusUrlRegex));
    }
});

When('the user clicks Search with empty Airline and Flight Number', async function () {
    await this.flightTracker.clickSearchWithEmptyFlightNo();
});

Then('the user can navigate to each Domestic Airline listed in Excel sheet {string}', async function (sheetName) {
    const airlines = readExcelSheet(sheetName, 'flightTrackerData.xlsx');
    this.expect(airlines.length).toBeGreaterThan(0);
    for (const airline of airlines) {
        await this.flightTracker.openFlightStatusPage();
        await this.flightTracker.openLinkAndVerifyUrl(airline.name, airline.expectedUrlRegex);
        await this.expect(this.page).toHaveURL(new RegExp(airline.expectedUrlRegex));
    }
});

Then('the user should be navigated to the expected vertical URL from JSON test data', async function () {
    const { navVertical } = readJsonData('flightTrackerData.json');
    await this.expect(this.page).toHaveURL(new RegExp(navVertical.expectedUrlRegex));
});

Then('the user can open each quick link from the parameterized data table:', async function (dataTable) {
    for (const row of dataTable.hashes()) {
        await this.flightTracker.openFlightStatusPage();
        await this.flightTracker.openLinkAndVerifyUrl(row.linkText, row.expectedUrlPattern);
        await this.expect(this.page).toHaveURL(new RegExp(row.expectedUrlPattern));
    }
});

Then('switching to each Flight Tracker tab should display the expected input count:', async function (dataTable) {
    for (const row of dataTable.hashes()) {
        await this.flightTracker.switchToTab(row.tabName);
        await this.expect(this.flightTracker.allInputs).toHaveCount(Number(row.expectedInputs));
    }
});

But('the browser should remain on the Flight Status page with empty route inputs', async function () {
    const { expected } = readJsonData('flightTrackerData.json');
    await this.expect(this.page).toHaveURL(new RegExp(expected.flightStatusUrlRegex));
    await this.expect(this.flightTracker.departureInput).toHaveValue('');
    await this.expect(this.flightTracker.arrivalInput).toHaveValue('');
});

But('the browser should remain on the Flight Status page without a valid route', async function () {
    const { expected } = readJsonData('flightTrackerData.json');
    await this.expect(this.page).toHaveURL(new RegExp(expected.flightStatusUrlRegex));
});

But('the browser should remain on the Flight Status page without flight results', async function () {
    const { expected } = readJsonData('flightTrackerData.json');
    await this.expect(this.page).toHaveURL(new RegExp(expected.flightStatusUrlRegex));
});
