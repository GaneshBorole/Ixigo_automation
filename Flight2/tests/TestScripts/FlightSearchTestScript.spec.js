const { test, expect } = require('@playwright/test');
const { FlightSearchPageActions } = require('../PageActions/FlightSearchPageActions.spec.js');
const { CommonUtils } = require('../../utils/CommonUtils.js');

const flightData = CommonUtils.loadTestData('flightSearchData.json');
const flightCsvData = CommonUtils.loadCsvData('flightSearchData.csv');

test.describe('Flight Search Test', () => {
    test('TC_FightSearch_01 - Validate one-way domestic flight search with valid details', async ({ page }) => {
        test.setTimeout(90000);

        const data = flightCsvData.find(row => row.testCase === 'TC_FightSearch_01');
        const flightSearchPage = new FlightSearchPageActions(page, expect);

        // 1. Navigate to the Flight Search page
        await flightSearchPage.launchBrowserAndGotoURL("https://www.ixigo.com/");
        await flightSearchPage.waitForFlightSearchPageLoad();

        // 2. Select Trip Type as "One Way"
        await flightSearchPage.selectTripType(data.tripType);

        // 3. Enter a valid domestic Origin city (Pune - PNQ)
        await flightSearchPage.enterOriginCity(data.originCity, data.originCode);
        await expect(flightSearchPage.originDisplay).toContainText(data.originCode);

        // 4. Enter a valid domestic Destination city (Delhi - DEL)
        await flightSearchPage.enterDestinationCity(data.destinationCity, data.destinationCode);
        await expect(flightSearchPage.destinationDisplay).toContainText(data.destinationCode);

        // 5. Select a valid future Departure Date (20-Dec-2026)
        await flightSearchPage.selectDepartureDate(data.departureDate);
        await expect(flightSearchPage.departureDateDisplay).toContainText(data.departureDisplay);

        // 6. Select Passengers and Cabin Class (1 Adult, Economy)
        await flightSearchPage.selectPassengersAndClass(
            Number(data.adults),
            Number(data.children),
            Number(data.infants),
            data.cabinClass
        );
        await expect(flightSearchPage.travellersDisplay).toContainText(`${data.adults} Traveller`);
        await expect(flightSearchPage.travellersDisplay).toContainText(data.cabinClass);

        // Click Search and verify available one-way domestic flights with route, date, class, fares, and timings
        await flightSearchPage.clickSearchButton();
        await flightSearchPage.verifyFlightResults({
            from: data.originCode,
            to: data.destinationCode,
            date: data.expectedDate,
            adults: data.expectedAdults,
            class: data.expectedClass,
        });
    });

    test('TC_FightSearch_02 - Validate selecting Return date after One Way switches to Round Trip and searches', async ({ page }) => {
        test.setTimeout(90000);

        const data = flightCsvData.find(row => row.testCase === 'TC_FightSearch_02');
        const flightSearchPage = new FlightSearchPageActions(page, expect);

        // 1. Navigate to the Flight Search page
        await flightSearchPage.launchBrowserAndGotoURL("https://www.ixigo.com/");
        await flightSearchPage.waitForFlightSearchPageLoad();

        // 2. Select "One Way"
        await flightSearchPage.selectTripType(data.tripType);

        // 3. Enter "PNQ - Pune" in From and "DEL - New Delhi" in To
        await flightSearchPage.enterOriginCity(data.originCity, data.originCode);
        await expect(flightSearchPage.originDisplay).toContainText(data.originCode);

        await flightSearchPage.enterDestinationCity(data.destinationCity, data.destinationCode);
        await expect(flightSearchPage.destinationDisplay).toContainText(data.destinationCode);

        // 4. Select a Departure date (20-Dec-2026)
        await flightSearchPage.selectDepartureDate(data.departureDate);
        await expect(flightSearchPage.departureDateDisplay).toContainText(data.departureDisplay);

        // 5. Enter a Return date in the "Return" field (25-Dec-2026)
        await flightSearchPage.selectReturnDate(data.returnDate);
        await expect(flightSearchPage.returnDateDisplay).toContainText(data.returnDisplay);
        await expect(flightSearchPage.roundTripTab).toHaveClass(/border-selection-outline/);

        // 6. Click "Search" and verify Round Trip search results load
        await flightSearchPage.clickSearchButton();
        await flightSearchPage.verifyFlightResults({
            from: data.originCode,
            to: data.destinationCode,
            date: data.expectedDate,
            returnDate: data.expectedReturnDate,
        });
    });

    test('TC_FightSearch_03 - Validate Round Trip flight search with 1 Traveller Economy', async ({ page }) => {
        test.setTimeout(90000);

        const data = flightData.domesticRoundTrip;
        const flightSearchPage = new FlightSearchPageActions(page, expect);

        await flightSearchPage.launchBrowserAndGotoURL("https://www.ixigo.com/");
        await flightSearchPage.waitForFlightSearchPageLoad();

        // 1. Click "Round Trip"
        await flightSearchPage.selectTripType(data.tripType);
        await expect(flightSearchPage.roundTripTab).toHaveClass(/border-selection-outline/);

        // 2. Enter "PNQ - Pune" in the "From" field
        await flightSearchPage.enterOriginCity(data.originCity, data.originCode);
        await expect(flightSearchPage.originDisplay).toContainText(data.originCode);

        // 3. Enter "DEL - New Delhi" in the "To" field
        await flightSearchPage.enterDestinationCity(data.destinationCity, data.destinationCode);
        await expect(flightSearchPage.destinationDisplay).toContainText(data.destinationCode);

        // 4. Select a valid Departure date
        await flightSearchPage.selectDepartureDate(data.departureDate);
        await expect(flightSearchPage.departureDateDisplay).toContainText(data.departureDisplay);

        // 5. Select a valid Return date on or after the Departure date
        await flightSearchPage.selectReturnDate(data.returnDate);
        await expect(flightSearchPage.returnDateDisplay).toContainText(data.returnDisplay);

        // 6. Keep "1 Traveller, Economy" in Travellers & Class
        await expect(flightSearchPage.travellersDisplay).toContainText(`${data.adults} Traveller`);
        await expect(flightSearchPage.travellersDisplay).toContainText(data.cabinClass);

        // 7. Click "Search"
        await flightSearchPage.clickSearchButton();
        await flightSearchPage.verifyFlightResults(data.expectedParams);
    });

    test('TC_FightSearch_04 - Validate identical PNQ entered in To and From blocks search', async ({ page }) => {
        test.setTimeout(90000);

        const data = flightData.sameCityBlocked;
        const flightSearchPage = new FlightSearchPageActions(page, expect);

        await flightSearchPage.launchBrowserAndGotoURL("https://www.ixigo.com/");
        await flightSearchPage.waitForFlightSearchPageLoad();

        // 1. Select One Way
        await flightSearchPage.selectTripType(data.tripType);

        // 2. Enter PNQ in To
        await flightSearchPage.enterDestinationCity(data.city, data.code);
        await expect(flightSearchPage.destinationDisplay).toContainText(data.code);

        // 3. Enter PNQ in From
        await flightSearchPage.enterOriginCity(data.city, data.code);
        await expect(flightSearchPage.originDisplay).toContainText(data.code);

        // Verify same-city validation error appears and search does not navigate away
        await expect(flightSearchPage.sameCityErrorMessage).toBeVisible({ timeout: 10000 });
        await flightSearchPage.clickSearchButton();
        await expect(page).toHaveURL("https://www.ixigo.com/");
    });

    test('TC_FightSearch_05 - Validate Swap icon swaps From (PNQ) and To (DEL) cities', async ({ page }) => {
        test.setTimeout(90000);

        const data = flightData.swapCities;
        const flightSearchPage = new FlightSearchPageActions(page, expect);

        // 1. Open https://ixigo.com on the Flights tab
        await flightSearchPage.launchBrowserAndGotoURL("https://www.ixigo.com/");
        await flightSearchPage.waitForFlightSearchPageLoad();
        await expect(flightSearchPage.oneWayTab).toBeVisible();

        // 2. Select Pune (PNQ) in the From field and New Delhi (DEL) in the To field
        await flightSearchPage.enterOriginCity(data.originCity, data.originCode);
        await expect(flightSearchPage.originDisplay).toContainText(data.originCode);

        await flightSearchPage.enterDestinationCity(data.destinationCity, data.destinationCode);
        await expect(flightSearchPage.destinationDisplay).toContainText(data.destinationCode);

        // 3. Click the Swap icon located between the two fields
        await flightSearchPage.clickSwapCitiesButton();
        await expect(flightSearchPage.originDisplay).toContainText(data.destinationCode);
        await expect(flightSearchPage.destinationDisplay).toContainText(data.originCode);
    });

    test('TC_FightSearch_06 - Validate round-trip international flight search with valid details', async ({ page }) => {
        test.setTimeout(90000);

        const data = flightData.internationalRoundTrip;
        const flightSearchPage = new FlightSearchPageActions(page, expect);

        await flightSearchPage.launchBrowserAndGotoURL("https://www.ixigo.com/");
        await flightSearchPage.waitForFlightSearchPageLoad();

        // 1. Click "Round Trip"
        await flightSearchPage.selectTripType(data.tripType);
        await expect(flightSearchPage.roundTripTab).toHaveClass(/border-selection-outline/);

        // 2. Enter international Origin (Delhi - DEL) and Destination (Dubai - DXB)
        await flightSearchPage.enterOriginCity(data.originCity, data.originCode);
        await expect(flightSearchPage.originDisplay).toContainText(data.originCode);

        await flightSearchPage.enterDestinationCity(data.destinationCity, data.destinationCode);
        await expect(flightSearchPage.destinationDisplay).toContainText(data.destinationCode);

        // 3. Select Departure and Return dates
        await flightSearchPage.selectDepartureDate(data.departureDate);
        await expect(flightSearchPage.departureDateDisplay).toContainText(data.departureDisplay);

        await flightSearchPage.selectReturnDate(data.returnDate);
        await expect(flightSearchPage.returnDateDisplay).toContainText(data.returnDisplay);

        // 4. Verify 1 Traveller, Economy and click Search
        await expect(flightSearchPage.travellersDisplay).toContainText(`${data.adults} Traveller`);
        await expect(flightSearchPage.travellersDisplay).toContainText(data.cabinClass);

        await flightSearchPage.clickSearchButton();
        await flightSearchPage.verifyFlightResults(data.expectedParams);
    });

    test('TC_FightSearch_07 - Validate past dates cannot be selected in the departure calendar', async ({ page }) => {
        test.setTimeout(90000);

        const flightSearchPage = new FlightSearchPageActions(page, expect);

        await flightSearchPage.launchBrowserAndGotoURL("https://www.ixigo.com/");
        await flightSearchPage.waitForFlightSearchPageLoad();

        // Open departure calendar and verify past dates and previous-month navigation are disabled
        await flightSearchPage.verifyPastDatesCannotBeSelected();
    });

    test('TC_FightSearch_CSV_Multi - Execute multiple CSV positive and negative inputs in one test', async ({ page }) => {
        test.setTimeout(300000);
        const rows = flightCsvData.filter(row => row.testCase.startsWith('TC_FightSearch_CSV_'));
        expect(rows.length).toBeGreaterThan(0);

        const flightSearchPage = new FlightSearchPageActions(page, expect);

        for (const data of rows) {
            await flightSearchPage.launchBrowserAndGotoURL("https://www.ixigo.com/");
            await flightSearchPage.waitForFlightSearchPageLoad();
            await flightSearchPage.selectTripType(data.tripType);

            if (data.type === 'negative') {
                if (data.originCode && data.originCode === data.destinationCode) {
                    await flightSearchPage.enterDestinationCity(data.destinationCity, data.destinationCode);
                    await flightSearchPage.enterOriginCity(data.originCity, data.originCode);
                    await expect(flightSearchPage.sameCityErrorMessage).toBeVisible({ timeout: 10000 });
                    await expect(flightSearchPage.sameCityErrorMessage).toContainText(data.expectedError);
                    await flightSearchPage.clickSearchButton();
                    await expect(page).toHaveURL("https://www.ixigo.com/");
                } else {
                    const matchCount = await flightSearchPage.typeInvalidOriginAndCountMatches(data.originCity, data.originCode);
                    expect(matchCount).toBe(0);
                    await expect(page).not.toHaveURL(/\/search\/result\/flight/i);
                }
                continue;
            }

            await flightSearchPage.enterOriginCity(data.originCity, data.originCode);
            await expect(flightSearchPage.originDisplay).toContainText(data.originCode);

            await flightSearchPage.enterDestinationCity(data.destinationCity, data.destinationCode);
            await expect(flightSearchPage.destinationDisplay).toContainText(data.destinationCode);

            await flightSearchPage.selectDepartureDate(data.departureDate);
            if (data.returnDate) {
                await flightSearchPage.selectReturnDate(data.returnDate);
            }
            await flightSearchPage.selectPassengersAndClass(
                Number(data.adults || 1),
                Number(data.children || 0),
                Number(data.infants || 0),
                data.cabinClass || 'Economy'
            );
            await flightSearchPage.clickSearchButton();

            const expectedParams = {
                from: data.originCode,
                to: data.destinationCode,
                date: data.expectedDate,
            };
            if (data.expectedReturnDate) expectedParams.returnDate = data.expectedReturnDate;
            if (data.expectedAdults) expectedParams.adults = data.expectedAdults;
            if (data.expectedClass) expectedParams.class = data.expectedClass;

            await flightSearchPage.verifyFlightResults(expectedParams);
        }
    });
});
