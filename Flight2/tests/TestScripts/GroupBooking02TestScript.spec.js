const { test, expect } = require('@playwright/test');
const { GroupBookingPageActions } = require('../PageActions/GroupBookingPageActions.spec.js');
const { FlightSearchPageActions } = require('../PageActions/FlightSearchPageActions.spec.js');
const { CommonUtils } = require('../../utils/CommonUtils.js');

const groupData = CommonUtils.loadTestData('groupBookingData.json');

test.describe('TC_GroupBooking_02 - Group Booking Passengers & Form Test', () => {
    test('TC_GroupBooking_02_01 - Verify Adults count options in Travellers and Class up to 9', async ({ page }) => {
        test.setTimeout(90000);

        const flightSearchPage = new FlightSearchPageActions(page, expect);
        const groupBookingPage = new GroupBookingPageActions(page, expect);

        // 1. Open https://www.ixigo.com/flights
        await flightSearchPage.launchBrowserAndGotoURL("https://www.ixigo.com/flights");
        await flightSearchPage.waitForFlightSearchPageLoad();

        // 2. Click on "Travellers & Class" & 3. Observe Adults count options (1..9 + Create Group Booking)
        const adultsOptions = await flightSearchPage.getAdultsOptions();
        expect(adultsOptions).toEqual(['1', '2', '3', '4', '5', '6', '7', '8', '9']);
        expect(Number(adultsOptions[adultsOptions.length - 1])).toBe(groupData.maxNormalAdults);
        await expect(groupBookingPage.createGroupBookingLink).toBeVisible();
    });

    test('TC_GroupBooking_02_02 - Verify 9 passengers is accepted as a normal booking', async ({ page }) => {
        test.setTimeout(90000);

        const data = groupData.normalNinePassengerOneWay;
        const flightSearchPage = new FlightSearchPageActions(page, expect);

        await flightSearchPage.launchBrowserAndGotoURL("https://www.ixigo.com/flights");
        await flightSearchPage.waitForFlightSearchPageLoad();

        // 1. Enter From and To cities
        await flightSearchPage.enterOriginCity(data.originCity, data.originCode);
        await flightSearchPage.enterDestinationCity(data.destinationCity, data.destinationCode);

        // 2. Select date 20-Dec-2026
        await flightSearchPage.selectDepartureDate(data.departureDate);
        await expect(flightSearchPage.departureDateDisplay).toContainText(data.departureDisplay);

        // 3. Open "Travellers & Class" and select "9"
        await flightSearchPage.selectPassengersAndClass(data.adults, 0, 0, 'Economy');
        await expect(flightSearchPage.travellersDisplay).toContainText('9 Travellers');
        await expect(page).toHaveURL(/\/flights/i);
    });

    test('TC_GroupBooking_02_03 - Verify group booking form accepts valid details for 12 passengers', async ({ page }) => {
        test.setTimeout(90000);

        const data = groupData.groupFormDetails;
        const flightSearchPage = new FlightSearchPageActions(page, expect);
        const groupBookingPage = new GroupBookingPageActions(page, expect);

        await flightSearchPage.launchBrowserAndGotoURL("https://www.ixigo.com/flights");
        await flightSearchPage.waitForFlightSearchPageLoad();

        // Open Travellers & Class -> Create Group Booking (10+ passengers flow)
        await flightSearchPage.openTravellersAndClass();
        const { groupPage } = await groupBookingPage.openGroupFormFromCreateLink();

        // 1 & 2. Fill group requirements, valid name/details, mobile, email, and 12 passengers
        await groupPage.fillGroupBookingForm(data);

        await expect(groupPage.groupOriginInput).toHaveValue(data.originCity);
        await expect(groupPage.groupDestinationInput).toHaveValue(data.destinationCity);
        await expect(groupPage.groupPassengersInput).toHaveValue(data.passengers);
        await expect(groupPage.groupEmailInput).toHaveValue(data.email);
        await expect(groupPage.groupPhoneInput).toHaveValue(data.mobile);
        await expect(groupPage.groupAdditionalDetailsTextarea).toContainText(data.name);
        await expect(groupPage.groupBookingSubmitButton).toBeEnabled();
    });

    test('TC_GroupBooking_02_04 - Verify filled group form reaches pre-submit state gated by Turnstile', async ({ page }) => {
        test.setTimeout(90000);

        const data = groupData.groupFormDetails;
        const groupBookingPage = new GroupBookingPageActions(page, expect);

        await groupBookingPage.openGroupBookingPage();
        await groupBookingPage.fillGroupBookingForm(data);

        // Verify valid details are populated and Submit is ready; form submission is gated by Cloudflare Turnstile
        await expect(groupBookingPage.groupPassengersInput).toHaveValue(data.passengers);
        await expect(groupBookingPage.groupEmailInput).toHaveValue(data.email);
        await expect(groupBookingPage.groupPhoneInput).toHaveValue(data.mobile);
        await expect(groupBookingPage.groupBookingSubmitButton).toBeVisible();
        await expect(groupBookingPage.groupBookingSubmitButton).toBeEnabled();
        await expect(groupBookingPage.groupTurnstileInput).toBeAttached();
    });

    test('TC_GroupBooking_02_05 - Verify flight search with 9 adults on a one-way route', async ({ page }) => {
        test.setTimeout(90000);

        const data = groupData.normalNinePassengerOneWay;
        const flightSearchPage = new FlightSearchPageActions(page, expect);

        await flightSearchPage.launchBrowserAndGotoURL("https://www.ixigo.com/flights");
        await flightSearchPage.waitForFlightSearchPageLoad();

        // 1. Enter route and date
        await flightSearchPage.enterOriginCity(data.originCity, data.originCode);
        await flightSearchPage.enterDestinationCity(data.destinationCity, data.destinationCode);
        await flightSearchPage.selectDepartureDate(data.departureDate);

        // 2. Select 9 Adults & 3. Click Search
        await flightSearchPage.selectPassengersAndClass(data.adults, 0, 0, 'Economy');
        await flightSearchPage.clickSearchButton();
        await flightSearchPage.verifyFlightResults(data.expectedParams);
    });

    test('TC_GroupBooking_02_06 - Verify round trip flight search with 9 passengers', async ({ page }) => {
        test.setTimeout(90000);

        const data = groupData.normalNinePassengerRoundTrip;
        const flightSearchPage = new FlightSearchPageActions(page, expect);

        await flightSearchPage.launchBrowserAndGotoURL("https://www.ixigo.com/flights");
        await flightSearchPage.waitForFlightSearchPageLoad();

        // 1. Select "Round Trip"
        await flightSearchPage.selectTripType(data.tripType);
        await expect(flightSearchPage.roundTripTab).toHaveClass(/border-selection-outline/);

        // 2. Enter route (Pune PNQ -> Goa GOI) and both dates
        await flightSearchPage.enterOriginCity(data.originCity, data.originCode);
        await flightSearchPage.enterDestinationCity(data.destinationCity, data.destinationCode);
        await flightSearchPage.selectDepartureDate(data.departureDate);
        await flightSearchPage.selectReturnDate(data.returnDate);

        // 3. Select 9 passengers & 4. Submit Search
        await flightSearchPage.selectPassengersAndClass(data.adults, 0, 0, 'Economy');
        await flightSearchPage.clickSearchButton();
        await flightSearchPage.verifyFlightResults(data.expectedParams);
    });
});
