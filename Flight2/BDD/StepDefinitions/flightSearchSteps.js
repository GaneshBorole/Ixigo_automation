const { Given, When, Then } = require('@cucumber/cucumber');
const { CsvReader } = require('../../utils/CsvReader.js');
const { JsonReader } = require('../../utils/JsonReader.js');
const { ExcelReader } = require('../../utils/ExcelReader.js');
const { FlightSearchData } = require('../../utils/DataModels.js');

const SCENARIO1_CSV = 'BDD/TestData/scenario1_data.csv';
const SCENARIO1_JSON = 'BDD/TestData/scenario1_data.json';

Given('the user opens the Ixigo Flight Search page', async function () {
    await this.flightSearchPage.launchBrowserAndGotoURL('https://www.ixigo.com/');
    await this.flightSearchPage.waitForFlightSearchPageLoad();
});

When('the user selects Trip Type {string}', async function (tripType) {
    await this.flightSearchPage.selectTripType(tripType);
});

When('the user enters Origin city {string} with airport code {string}', async function (cityName, airportCode) {
    await this.flightSearchPage.enterOriginCity(cityName, airportCode);
    await this.expect(this.flightSearchPage.originDisplay).toContainText(airportCode);
});

When('the user enters Destination city {string} with airport code {string}', async function (cityName, airportCode) {
    await this.flightSearchPage.enterDestinationCity(cityName, airportCode);
    await this.expect(this.flightSearchPage.destinationDisplay).toContainText(airportCode);
});

When('the user selects Departure date {string}', async function (departureDate) {
    await this.flightSearchPage.selectDepartureDate(departureDate);
});

When('the user selects Return date {string}', async function (returnDate) {
    await this.flightSearchPage.selectReturnDate(returnDate);
});

When(
    'the user selects {int} Adult, {int} Children, {int} Infants and {string} cabin class',
    async function (adults, children, infants, cabinClass) {
        await this.flightSearchPage.selectPassengersAndClass(adults, children, infants, cabinClass);
        await this.expect(this.flightSearchPage.travellersDisplay).toContainText(`${adults} Traveller`);
        await this.expect(this.flightSearchPage.travellersDisplay).toContainText(cabinClass);
    }
);

When('the user keeps {int} Traveller and {string} cabin class', async function (travellers, cabinClass) {
    await this.expect(this.flightSearchPage.travellersDisplay).toContainText(`${travellers} Traveller`);
    await this.expect(this.flightSearchPage.travellersDisplay).toContainText(cabinClass);
});

When('the user clicks the Swap icon between Origin and Destination', async function () {
    await this.flightSearchPage.clickSwapCitiesButton();
});

When('the user clicks the Search button', async function () {
    await this.flightSearchPage.clickSearchButton();
});

Then('the Trip Type should automatically switch to {string}', async function (tripType) {
    if (tripType === 'Round Trip') {
        await this.expect(this.flightSearchPage.roundTripTab).toHaveClass(/border-selection-outline/);
    } else {
        await this.expect(this.flightSearchPage.oneWayTab).toHaveClass(/border-selection-outline/);
    }
});

Then(
    'one-way flight search results from {string} to {string} for date {string} with {int} adult and class {string} should be displayed with fares and timings',
    async function (originCode, destinationCode, expectedDateParam, adults, expectedClassParam) {
        await this.flightSearchPage.verifyFlightResults({
            from: originCode,
            to: destinationCode,
            date: expectedDateParam,
            adults: String(adults),
            class: expectedClassParam,
        });
    }
);

Then(
    'round-trip flight search results from {string} to {string} for departure {string} and return {string} should be displayed with fares and timings',
    async function (originCode, destinationCode, expectedDateParam, expectedReturnParam) {
        await this.flightSearchPage.verifyFlightResults({
            from: originCode,
            to: destinationCode,
            date: expectedDateParam,
            returnDate: expectedReturnParam,
        });
    }
);

Then('the error message {string} should be displayed and search should remain blocked', async function (errorText) {
    await this.expect(this.page.locator(`div:text-is('${errorText}'):visible`).first()).toBeVisible({ timeout: 10000 });
    await this.flightSearchPage.clickSearchButton();
    await this.expect(this.page).toHaveURL('https://www.ixigo.com/');
});

Then(
    'Origin should display {string} and Destination should display {string}',
    async function (expectedOrigin, expectedDestination) {
        await this.expect(this.flightSearchPage.originDisplay).toContainText(expectedOrigin);
        await this.expect(this.flightSearchPage.destinationDisplay).toContainText(expectedDestination);
    }
);

Then('past dates should be disabled and unselectable in the departure calendar', async function () {
    await this.flightSearchPage.verifyPastDatesCannotBeSelected();
});

async function runPositiveFlightSearch(world, record) {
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
    await world.flightSearchPage.clickSearchButton();
}

async function runNegativeFlightSearch(world, record) {
    await world.flightSearchPage.selectTripType(record.tripType);

    if (record.originCode && record.originCode === record.destinationCode) {
        await world.flightSearchPage.enterDestinationCity(record.destinationCity.split(',')[0].trim(), record.destinationCode);
        await world.flightSearchPage.enterOriginCity(record.originCity.split(',')[0].trim(), record.originCode);
        await world.expect(world.flightSearchPage.sameCityErrorMessage).toBeVisible({ timeout: 10000 });
        await world.expect(world.flightSearchPage.sameCityErrorMessage).toContainText(record.expectedErrorMessage);
        await world.flightSearchPage.clickSearchButton();
        await world.expect(world.page).toHaveURL('https://www.ixigo.com/');
    } else if (!record.originCity) {
        await world.flightSearchPage.clearOriginCity();
        await world.flightSearchPage.enterDestinationCity(record.destinationCity.split(',')[0].trim(), record.destinationCode);
        if (record.departureDate) {
            await world.flightSearchPage.selectDepartureDate(record.departureDate);
        }
        await world.flightSearchPage.clickSearchButton();
        await world.expect(world.page).not.toHaveURL(/\/search\/result\/flight/i);
        await world.expect(world.page).toHaveURL('https://www.ixigo.com/');
    } else {
        const matchCount = await world.flightSearchPage.typeInvalidOriginAndCountMatches(
            record.originCity,
            record.originCode
        );
        world.expect(matchCount).toBe(0);
        await world.expect(world.page).not.toHaveURL(/\/search\/result\/flight/i);
    }
}

async function runCsvBatch(world, rowType, rowHandler) {
    const rows = CsvReader.readCsv(SCENARIO1_CSV)
        .map((row) => new FlightSearchData(row))
        .filter((row) => row.type.toLowerCase() === rowType.toLowerCase());
    world.expect(rows.length).toBeGreaterThan(0);

    for (let i = 0; i < rows.length; i++) {
        const record = rows[i];
        world.dataRowIndex = `${rowType}_${record.testCaseId}`;
        if (i > 0) {
            await world.flightSearchPage.launchBrowserAndGotoURL('https://www.ixigo.com/');
            await world.flightSearchPage.waitForFlightSearchPageLoad();
        }
        await rowHandler(record);
    }
}

When('the user executes all {string} flight search inputs from CSV', { timeout: 300000 }, async function (rowType) {
    await runCsvBatch(this, rowType, async (record) => {
        await runPositiveFlightSearch(this, record);
        await this.flightSearchPage.verifyFlightResults({
            from: record.originCode,
            to: record.destinationCode,
            adults: String(record.adults),
        });
    });
});

Then('negative flight search validation should block all {string} inputs from CSV', { timeout: 300000 }, async function (rowType) {
    await runCsvBatch(this, rowType, async (record) => {
        await runNegativeFlightSearch(this, record);
    });
});

When('the user executes positive flight search from JSON test case {string}', async function (testCaseId) {
    this.dataRowIndex = testCaseId;
    const record = JsonReader.getRecordByTestCaseId(SCENARIO1_JSON, testCaseId, FlightSearchData);
    this.activeFlightRecord = record;
    await runPositiveFlightSearch(this, record);
});

Then('the flight search results page should match JSON test case {string}', async function (testCaseId) {
    const record = this.activeFlightRecord || JsonReader.getRecordByTestCaseId(SCENARIO1_JSON, testCaseId, FlightSearchData);
    await this.flightSearchPage.verifyFlightResults({
        from: record.originCode,
        to: record.destinationCode,
        adults: String(record.adults),
    });
});

Then('negative flight search validation should block search for JSON test case {string}', async function (testCaseId) {
    this.dataRowIndex = testCaseId;
    const record = JsonReader.getRecordByTestCaseId(SCENARIO1_JSON, testCaseId, FlightSearchData);
    await runNegativeFlightSearch(this, record);
});

async function runExcelDataTable(world, dataTable, forcedType = null) {
    const entries = dataTable.hashes();
    world.expect(entries.length).toBeGreaterThan(0);

    for (let i = 0; i < entries.length; i++) {
        const entry = entries[i];
        const fileName = entry.fileName || entry.file || entry.xlsxFile;
        const sheetName = entry.sheetName || entry.sheet;
        const cellRef = entry.cellRef || entry.cell || entry.cellReference;

        const { record, cellRef: normalizedRef, sheetName: resolvedSheet } =
            await ExcelReader.readRowByCellRef(fileName, sheetName, cellRef, FlightSearchData);

        world.dataRowIndex = `${resolvedSheet}_${normalizedRef}_${record.testCaseId || 'row'}`;

        if (i > 0) {
            await world.flightSearchPage.launchBrowserAndGotoURL('https://www.ixigo.com/');
            await world.flightSearchPage.waitForFlightSearchPageLoad();
        }

        const caseType = (forcedType || record.type || 'positive').toLowerCase();
        if (caseType === 'negative') {
            await runNegativeFlightSearch(world, record);
        } else {
            await runPositiveFlightSearch(world, record);
            await world.flightSearchPage.verifyFlightResults({
                from: record.originCode,
                to: record.destinationCode,
                adults: String(record.adults),
            });
        }
    }
}

When('the user executes flight search from Excel data table:', { timeout: 300000 }, async function (dataTable) {
    await runExcelDataTable(this, dataTable);
});

Then('negative flight search validation should block all Excel data table entries:', { timeout: 300000 }, async function (dataTable) {
    await runExcelDataTable(this, dataTable, 'negative');
});
