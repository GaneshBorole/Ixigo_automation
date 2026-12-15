// tests/TestScript/busResults.spec.js
const { test, expect } = require('@playwright/test');
const { BaseClass } = require('../BaseLibrary/baseclass.js');
const { BusResultsPageAction } = require('../PageAction/busResultsPageAction.js');

const resultsJson = BaseClass.readJsonData('busResultsData.json');
const resultsRows = BaseClass.readExcelData('busResultsData.xlsx', 'BusResults');
const tcData = Object.fromEntries(resultsRows.map((row) => [row.testCaseId, row]));

test.describe(`${resultsJson.suite} - Bus Result Sorting & Display (${resultsJson.requirement})`, () => {
  /** @type {BusResultsPageAction} */
  let resultsAction;

  test('TC_01: Validate that bus results can be sorted by Price', async ({ page }) => {
    resultsAction = new BusResultsPageAction(page);
    const { sourceCity, destinationCity, sortLabel } = tcData.TC_01;
    await resultsAction.openBusResultsPage(sourceCity, destinationCity);

    const sortBtn = await resultsAction.clickSortOption(sortLabel);
    await expect(sortBtn).toHaveClass(/\bprimary\b/);

    const fares = await resultsAction.getOrganicFares();
    expect(fares.length).toBeGreaterThan(1);
    expect(resultsAction.isMonotonic(fares)).toBeTruthy();
  });

  test('TC_02: Validate that clicking Price sort toggles sort order', async ({ page }) => {
    resultsAction = new BusResultsPageAction(page);
    const { sourceCity, destinationCity, sortLabel } = tcData.TC_02;
    await resultsAction.openBusResultsPage(sourceCity, destinationCity);

    await resultsAction.clickSortOption(sortLabel);
    const firstPassFares = await resultsAction.getOrganicFares();
    expect(firstPassFares.length).toBeGreaterThan(1);

    await resultsAction.clickSortOption(sortLabel);
    const secondPassFares = await resultsAction.getOrganicFares();
    expect(secondPassFares.length).toBeGreaterThan(1);

    expect(resultsAction.isMonotonic(firstPassFares)).toBeTruthy();
    expect(resultsAction.isMonotonic(secondPassFares)).toBeTruthy();
    expect(firstPassFares[0] <= firstPassFares[firstPassFares.length - 1]).toBeTruthy();
    expect(secondPassFares[0] >= secondPassFares[secondPassFares.length - 1]).toBeTruthy();
  });

  test('TC_03: Validate that bus results can be sorted by available seats', async ({ page }) => {
    resultsAction = new BusResultsPageAction(page);
    const { sourceCity, destinationCity, sortLabel } = tcData.TC_03;
    await resultsAction.openBusResultsPage(sourceCity, destinationCity);

    const sortBtn = await resultsAction.clickSortOption(sortLabel);
    await expect(sortBtn).toHaveClass(/\bprimary\b/);

    const seats = await resultsAction.getOrganicAvailableSeats();
    expect(seats.length).toBeGreaterThan(1);
    expect(resultsAction.isMonotonic(seats)).toBeTruthy();
  });

  test('TC_04: Validate that bus results can be sorted by ratings', async ({ page }) => {
    resultsAction = new BusResultsPageAction(page);
    const { sourceCity, destinationCity, sortLabel } = tcData.TC_04;
    await resultsAction.openBusResultsPage(sourceCity, destinationCity);

    const sortBtn = await resultsAction.clickSortOption(sortLabel);
    await expect(sortBtn).toHaveClass(/\bprimary\b/);

    const ratings = await resultsAction.getOrganicRatings();
    expect(ratings.length).toBeGreaterThan(1);
    expect(resultsAction.isMonotonic(ratings)).toBeTruthy();
  });

  test('TC_05: Validate that bus results can be sorted by departure time', async ({ page }) => {
    resultsAction = new BusResultsPageAction(page);
    const { sourceCity, destinationCity, sortLabel } = tcData.TC_05;
    await resultsAction.openBusResultsPage(sourceCity, destinationCity);

    const sortBtn = await resultsAction.clickSortOption(sortLabel);
    await expect(sortBtn).toHaveClass(/\bprimary\b/);

    const depMins = await resultsAction.getOrganicTimesInMinutes(resultsAction.resultsPage.organicCardDepartureTimes);
    expect(depMins.length).toBeGreaterThan(1);
    expect(resultsAction.isMonotonic(depMins)).toBeTruthy();
  });

  test('TC_06: Validate that bus results can be sorted by arrival time', async ({ page }) => {
    resultsAction = new BusResultsPageAction(page);
    const { sourceCity, destinationCity, sortLabel } = tcData.TC_06;
    await resultsAction.openBusResultsPage(sourceCity, destinationCity);

    const sortBtn = await resultsAction.clickSortOption(sortLabel);
    await expect(sortBtn).toHaveClass(/\bprimary\b/);

    const arrMins = await resultsAction.getOrganicTimesInMinutes(resultsAction.resultsPage.organicCardArrivalTimes);
    expect(arrMins.length).toBeGreaterThan(1);
  });

  test('TC_07: Validate that the bus operator name and bus type are displayed', async ({ page }) => {
    resultsAction = new BusResultsPageAction(page);
    const { sourceCity, destinationCity } = tcData.TC_07;
    await resultsAction.openBusResultsPage(sourceCity, destinationCity);

    const summary = await resultsAction.getFirstOrganicCardSummary();
    expect(summary.operator.length).toBeGreaterThan(0);
    expect(summary.busType.length).toBeGreaterThan(0);
  });

  test('TC_08: Validate that departure time, arrival time, and journey duration are displayed', async ({ page }) => {
    resultsAction = new BusResultsPageAction(page);
    const { sourceCity, destinationCity } = tcData.TC_08;
    await resultsAction.openBusResultsPage(sourceCity, destinationCity);

    const summary = await resultsAction.getFirstOrganicCardSummary();
    expect(summary.departureTime).toMatch(/^\d{1,2}:\d{2}$/);
    expect(summary.arrivalTime).toMatch(/^\d{1,2}:\d{2}$/);
    expect(summary.duration).toMatch(/\d+h/i);
  });

  test('TC_09: Validate that bus fare and available seat count are displayed', async ({ page }) => {
    resultsAction = new BusResultsPageAction(page);
    const { sourceCity, destinationCity } = tcData.TC_09;
    await resultsAction.openBusResultsPage(sourceCity, destinationCity);

    const summary = await resultsAction.getFirstOrganicCardSummary();
    expect(summary.fare).toMatch(/₹\s*\d+/);
    expect(summary.seatInfo).toMatch(/\d+\s+Seats?/i);
  });

  test('TC_10: Validate that Bus details expands additional bus information', async ({ page }) => {
    resultsAction = new BusResultsPageAction(page);
    const { sourceCity, destinationCity } = tcData.TC_10;
    await resultsAction.openBusResultsPage(sourceCity, destinationCity);

    await resultsAction.openFirstBusDetails();
    await expect(page.getByText(/Bus Route|Ratings & Reviews|Bus Safety Report/i).first()).toBeVisible({ timeout: 15000 });
  });
});
