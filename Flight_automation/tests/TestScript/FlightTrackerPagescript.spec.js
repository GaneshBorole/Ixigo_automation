import { test, expect } from "@playwright/test";
import { FlightTrackerPageAction } from "../PageAction/FlightTrackerPageAction.js";
import { readJsonData, readExcelSheet } from "../../TestData/dataReader.js";

const trackerJson = readJsonData('flightTrackerData.json');
const airlinesExcel = readExcelSheet('DomesticAirlines', 'flightTrackerData.xlsx');
const navExcel = readExcelSheet('Navigation', 'flightTrackerData.xlsx')[0];

test.describe('TS_FlightTracker_02 - Flight Tracker Pro Links & Route Validation', () => {
    let flightTracker;

    test.beforeEach(async ({ page }) => {
        flightTracker = new FlightTrackerPageAction(page, expect);
        await flightTracker.openFlightStatusPage();
    });

    // TC_13 (Positive, Data-Driven from TestData/flightTrackerData.xlsx -> DomesticAirlines)
    for (const airline of airlinesExcel) {
        test(`TC_13 - Verify user can open "${airline.name}" page from Domestic Airlines links`, async ({ page }) => {
            await flightTracker.openLinkAndVerifyUrl(airline.name, airline.expectedUrlRegex);
            await expect(page).toHaveURL(new RegExp(airline.expectedUrlRegex));
        });
    }

    // TC_14 / TC_15 (Positive, Data-Driven from TestData/flightTrackerData.json -> quickLinks)
    for (const quickLink of trackerJson.quickLinks) {
        test(`TC_14 - Verify user can open "${quickLink.linkText}" quick link`, async ({ page }) => {
            await flightTracker.openLinkAndVerifyUrl(quickLink.linkText, quickLink.expectedUrlRegex);
            await expect(page).toHaveURL(new RegExp(quickLink.expectedUrlRegex));
        });
    }

    // TC_16 (Positive)
    test('TC_16 - Verify user can navigate to Trains from Flight Tracker Pro top bar', async ({ page }) => {
        await flightTracker.openLinkAndVerifyUrl(trackerJson.navVertical.name, trackerJson.navVertical.expectedUrlRegex);
        await expect(page).toHaveURL(new RegExp(navExcel.expectedUrlRegex));
    });

    // TC_20 (Positive)
    test('TC_20 - Verify switching across Flight No, Route, and Scheduled tabs renders clean inputs', async () => {
        await flightTracker.switchToTab('Route');
        await expect(flightTracker.allInputs).toHaveCount(2);

        await flightTracker.switchToTab('Scheduled');
        await expect(flightTracker.allInputs).toHaveCount(1);

        await flightTracker.switchToTab('Flight No.');
        await expect(flightTracker.allInputs).toHaveCount(2);
    });

    // TC_18 (Negative)
    test('TC_18 - Verify search is not allowed when Departure and Arrival Airports are empty', async ({ page }) => {
        await flightTracker.switchToRouteTab();
        await flightTracker.clickSearchWithEmptyRoute();

        await expect(page).toHaveURL(new RegExp(navExcel.flightStatusUrlRegex));
        await expect(flightTracker.departureInput).toHaveValue('');
        await expect(flightTracker.arrivalInput).toHaveValue('');
    });

    // TC_19 (Negative, Data-Driven from TestData/flightTrackerData.json -> invalidDepartureInputs)
    for (const badInput of trackerJson.invalidDepartureInputs) {
        test(`TC_19 - Verify special characters "${badInput}" in Departure Airport do not trigger route navigation`, async ({ page }) => {
            await flightTracker.searchInvalidDepartureOnRoute(badInput);
            await expect(page).toHaveURL(new RegExp(navExcel.flightStatusUrlRegex));
        });
    }

    // TC_08 (Negative)
    test('TC_08 - Verify search is not allowed when Airline and Flight Number are empty', async ({ page }) => {
        await flightTracker.clickSearchWithEmptyFlightNo();
        await expect(page).toHaveURL(new RegExp(navExcel.flightStatusUrlRegex));
    });
});
