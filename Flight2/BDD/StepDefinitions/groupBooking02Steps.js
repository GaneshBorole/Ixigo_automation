import { Given, When, Then } from '@cucumber/cucumber';
import { GroupBookingPageActions } from '../../tests/PageAction/GroupBookingPageAction.js';
import csvReaderPkg from '../../utils/CsvReader.js';
import jsonReaderPkg from '../../utils/JsonReader.js';
import dataModelsPkg from '../../utils/DataModels.js';

const { CsvReader } = csvReaderPkg;
const { JsonReader } = jsonReaderPkg;
const { GroupBooking02Data } = dataModelsPkg;

const SCENARIO3_CSV = 'BDD/TestData/groupbooking02_data.csv';
const SCENARIO3_JSON = 'BDD/TestData/groupbooking02_data.json';

Given('the user opens the Ixigo Flights page for passenger checks', async function () {
    this.groupBookingPage = new GroupBookingPageActions(this.page, this.expect);
    await this.flightSearchPage.launchBrowserAndGotoURL('https://www.ixigo.com/flights');
    await this.flightSearchPage.waitForFlightSearchPageLoad();
});

When('the user opens the Travellers & Class selector', async function () {
    this.adultsOptions = await this.flightSearchPage.getAdultsOptions();
});

Then('the Adults options should be {string} through {string} and the Create Group Booking link should be visible', async function (minOpt, maxOpt) {
    this.expect(this.adultsOptions[0]).toBe(minOpt);
    this.expect(this.adultsOptions[this.adultsOptions.length - 1]).toBe(maxOpt);
    this.expect(this.adultsOptions).toEqual(['1', '2', '3', '4', '5', '6', '7', '8', '9']);
    await this.expect(this.groupBookingPage.createGroupBookingLink).toBeVisible();
});

When('the user selects {int} Adults and {string} cabin class', async function (adults, cabinClass) {
    await this.flightSearchPage.selectPassengersAndClass(adults, 0, 0, cabinClass);
});

Then('{int} Travellers should be accepted as a normal flight booking on the Flights page', async function (count) {
    await this.expect(this.flightSearchPage.travellersDisplay).toContainText(`${count} Travellers`);
    await this.expect(this.page).toHaveURL(/\/flights/i);
});

When('the user opens Travellers & Class and clicks Create Group Booking', async function () {
    await this.flightSearchPage.openTravellersAndClass();
    const { groupPage } = await this.groupBookingPage.openGroupFormFromCreateLink();
    this.activeGroupActions = groupPage;
});

When(
    'the user fills group form details with origin {string}, destination {string}, passengers {string}, name {string}, mobile {string}, email {string}',
    async function (originCity, destinationCity, passengers, name, mobile, email) {
        await this.activeGroupActions.fillGroupBookingForm({ originCity, destinationCity, passengers, name, mobile, email });
    }
);

Then(
    'the group booking form should retain passengers {string}, mobile {string}, email {string} and name {string}',
    async function (passengers, mobile, email, name) {
        await this.expect(this.activeGroupActions.groupPassengersInput).toHaveValue(passengers);
        await this.expect(this.activeGroupActions.groupPhoneInput).toHaveValue(mobile);
        await this.expect(this.activeGroupActions.groupEmailInput).toHaveValue(email);
        await this.expect(this.activeGroupActions.groupAdditionalDetailsTextarea).toContainText(name);
        await this.expect(this.activeGroupActions.groupBookingSubmitButton).toBeEnabled();
    }
);

When(
    'the user fills the direct group booking form with origin {string}, destination {string}, passengers {string}, name {string}, mobile {string}, email {string}',
    async function (originCity, destinationCity, passengers, name, mobile, email) {
        await this.groupBookingPage.fillGroupBookingForm({ originCity, destinationCity, passengers, name, mobile, email });
    }
);

Then('the group booking Submit button should be enabled and guarded by Cloudflare Turnstile', async function () {
    await this.expect(this.groupBookingPage.groupBookingSubmitButton).toBeVisible();
    await this.expect(this.groupBookingPage.groupBookingSubmitButton).toBeEnabled();
    await this.expect(this.groupBookingPage.groupTurnstileInput).toBeAttached();
});

Then(
    'flight search results for route {string} to {string} departure {string} with {int} adults should be displayed with fares and timings',
    async function (from, to, date, adults) {
        await this.flightSearchPage.verifyFlightResults({
            from,
            to,
            date,
            adults: String(adults),
        });
    }
);

Then(
    'round-trip flight search results for route {string} to {string} departure {string} return {string} with {int} adults should be displayed with fares and timings',
    async function (from, to, date, returnDate, adults) {
        await this.flightSearchPage.verifyFlightResults({
            from,
            to,
            date,
            returnDate,
            adults: String(adults),
        });
    }
);

async function runPositiveGroup02(world, record) {
    await world.flightSearchPage.selectTripType(record.tripType);
    await world.flightSearchPage.enterOriginCity(record.originCity.split(',')[0].trim(), record.originCode);
    await world.expect(world.flightSearchPage.originDisplay).toContainText(record.originCode);

    await world.flightSearchPage.enterDestinationCity(record.destinationCity.split(',')[0].trim(), record.destinationCode);
    await world.expect(world.flightSearchPage.destinationDisplay).toContainText(record.destinationCode);

    await world.flightSearchPage.selectDepartureDate(record.departureDate);
    if (record.returnDate) {
        await world.flightSearchPage.selectReturnDate(record.returnDate);
    }
    await world.flightSearchPage.selectPassengersAndClass(record.adults, 0, 0, record.cabinClass);
    await world.expect(world.flightSearchPage.travellersDisplay).toContainText(`${record.adults} Travellers`);
    await world.flightSearchPage.clickSearchButton();
    await world.flightSearchPage.verifyFlightResults({
        from: record.originCode,
        to: record.destinationCode,
        adults: String(record.adults),
    });
}

async function runNegativeGroup02(world, record) {
    if (record.originCode && record.originCode === record.destinationCode) {
        await world.flightSearchPage.selectTripType(record.tripType);
        await world.flightSearchPage.enterDestinationCity(record.destinationCity.split(',')[0].trim(), record.destinationCode);
        await world.flightSearchPage.enterOriginCity(record.originCity.split(',')[0].trim(), record.originCode);
        await world.expect(world.flightSearchPage.sameCityErrorMessage).toBeVisible({ timeout: 10000 });
        await world.flightSearchPage.clickSearchButton();
        await world.expect(world.page).toHaveURL(/\/flights/i);
    } else {
        const options = await world.flightSearchPage.getAdultsOptions();
        world.expect(options).not.toContain(String(record.adults));
        await world.expect(world.groupBookingPage.createGroupBookingLink).toBeVisible();
    }
}

Then('positive 9-passenger booking should succeed for CSV test case {string}', async function (testCaseId) {
    this.dataRowIndex = testCaseId;
    const record = new GroupBooking02Data(CsvReader.getRowByTestCaseId(SCENARIO3_CSV, testCaseId));
    await runPositiveGroup02(this, record);
});

Then('negative passenger booking validation should block CSV test case {string}', async function (testCaseId) {
    this.dataRowIndex = testCaseId;
    const record = new GroupBooking02Data(CsvReader.getRowByTestCaseId(SCENARIO3_CSV, testCaseId));
    await runNegativeGroup02(this, record);
});

Then('positive 9-passenger booking should succeed for JSON test case {string}', async function (testCaseId) {
    this.dataRowIndex = testCaseId;
    const record = JsonReader.getRecordByTestCaseId(SCENARIO3_JSON, testCaseId, GroupBooking02Data);
    await runPositiveGroup02(this, record);
});

Then('negative passenger booking validation should block JSON test case {string}', async function (testCaseId) {
    this.dataRowIndex = testCaseId;
    const record = JsonReader.getRecordByTestCaseId(SCENARIO3_JSON, testCaseId, GroupBooking02Data);
    await runNegativeGroup02(this, record);
});

Then('Adults option {string} should not be selectable in normal booking', async function (adultsCount) {
    this.dataRowIndex = `adults_${adultsCount}`;
    this.expect(this.adultsOptions).not.toContain(adultsCount);
    await this.expect(this.groupBookingPage.createGroupBookingLink).toBeVisible();
});
