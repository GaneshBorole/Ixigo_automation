// tests/TestScript/busFilters.spec.js
const { test, expect } = require('@playwright/test');
const { BaseClass } = require('../BaseLibrary/baseclass.js');
const { BusFiltersPageAction } = require('../PageAction/busFiltersPageAction.js');

const filterJson = BaseClass.readJsonData('busFiltersData.json');
const filterRows = BaseClass.readExcelData('busFiltersData.xlsx', 'BusFilters');
const tcData = Object.fromEntries(filterRows.map((row) => [row.testCaseId, row]));

test.describe(`${filterJson.suite} - Bus Type & Fare Filters (${filterJson.requirement})`, () => {
  /** @type {BusFiltersPageAction} */
  let filtersAction;

  test.beforeEach(async () => {
    // Page navigation happens inside each test using its Excel route row
  });

  test('TC_01: Validate that the AC filter displays AC buses', async ({ page }) => {
    filtersAction = new BusFiltersPageAction(page);
    const { sourceCity, destinationCity, busType } = tcData.TC_01;
    await filtersAction.openBusResultsPage(sourceCity, destinationCity);

    await filtersAction.selectBusTypeFilter(busType);
    const count = await filtersAction.getResultsCount();
    expect(count).toBeGreaterThan(0);

    const displayedTypes = await filtersAction.getDisplayedBusTypes();
    expect(displayedTypes.length).toBeGreaterThan(0);
    for (const typeText of displayedTypes) {
      expect(typeText).toMatch(/\bAC\b/i);
      expect(typeText).not.toMatch(/non[\s-]*a\/?c/i);
    }
  });

  test('TC_02: Validate that the Seater filter displays seater buses', async ({ page }) => {
    filtersAction = new BusFiltersPageAction(page);
    const { sourceCity, destinationCity, busType } = tcData.TC_02;
    await filtersAction.openBusResultsPage(sourceCity, destinationCity);

    await filtersAction.selectBusTypeFilter(busType);
    const count = await filtersAction.getResultsCount();
    expect(count).toBeGreaterThan(0);

    const displayedTypes = await filtersAction.getDisplayedBusTypes();
    expect(displayedTypes.length).toBeGreaterThan(0);
    for (const typeText of displayedTypes) {
      expect(typeText).toMatch(/(seater|semi[\s-]*sleeper)/i);
    }
  });

  test('TC_03: Validate that the Sleeper filter displays sleeper buses', async ({ page }) => {
    filtersAction = new BusFiltersPageAction(page);
    const { sourceCity, destinationCity, busType } = tcData.TC_03;
    await filtersAction.openBusResultsPage(sourceCity, destinationCity);

    await filtersAction.selectBusTypeFilter(busType);
    const count = await filtersAction.getResultsCount();
    expect(count).toBeGreaterThan(0);

    const displayedTypes = await filtersAction.getDisplayedBusTypes();
    expect(displayedTypes.length).toBeGreaterThan(0);
    for (const typeText of displayedTypes) {
      expect(typeText).toMatch(/sleeper/i);
    }
  });

  test('TC_04: Validate that multiple bus type filters follow the defined filter logic', async ({ page }) => {
    filtersAction = new BusFiltersPageAction(page);
    const { sourceCity, destinationCity, busType, secondBusType } = tcData.TC_04;
    await filtersAction.openBusResultsPage(sourceCity, destinationCity);

    await filtersAction.selectBusTypeFilter(busType);
    const countAfterFirst = await filtersAction.getResultsCount();

    await filtersAction.selectBusTypeFilter(secondBusType);
    const countAfterBoth = await filtersAction.getResultsCount();

    expect(countAfterBoth).toBeGreaterThan(0);
    expect(countAfterBoth).toBeLessThanOrEqual(countAfterFirst);

    const displayedTypes = await filtersAction.getDisplayedBusTypes();
    for (const typeText of displayedTypes) {
      expect(typeText).toMatch(/\bAC\b/i);
      expect(typeText).not.toMatch(/non[\s-]*a\/?c/i);
      expect(typeText).toMatch(/sleeper/i);
    }
  });

  test('TC_05: Validate that the selected bus type filter is visibly highlighted', async ({ page }) => {
    filtersAction = new BusFiltersPageAction(page);
    const { sourceCity, destinationCity, busType } = tcData.TC_05;
    await filtersAction.openBusResultsPage(sourceCity, destinationCity);

    await filtersAction.selectBusTypeFilter(busType);
    const appearance = await filtersAction.getBusTypeButtonAppearance(busType);

    expect(appearance.className).toMatch(new RegExp(filterJson.highlightStyles.activeClassRegex));
    expect(appearance.className).toMatch(new RegExp(filterJson.highlightStyles.primaryClassRegex));
    expect(appearance.borderColor).toBe(filterJson.highlightStyles.activeBorderColor);
  });

  test('TC_06: Validate that the minimum fare slider can be changed', async ({ page }) => {
    filtersAction = new BusFiltersPageAction(page);
    const { sourceCity, destinationCity, steps } = tcData.TC_06;
    await filtersAction.openBusResultsPage(sourceCity, destinationCity);

    const { before, after } = await filtersAction.adjustMinFareSlider(Number(steps));
    expect(after).toBeGreaterThan(before);
  });

  test('TC_07: Validate that the maximum fare slider can be changed', async ({ page }) => {
    filtersAction = new BusFiltersPageAction(page);
    const { sourceCity, destinationCity, steps } = tcData.TC_07;
    await filtersAction.openBusResultsPage(sourceCity, destinationCity);

    const { before, after } = await filtersAction.adjustMaxFareSlider(Number(steps));
    expect(after).toBeLessThan(before);
  });

  test('TC_08: Validate that displayed buses match the updated fare range', async ({ page }) => {
    filtersAction = new BusFiltersPageAction(page);
    const { sourceCity, destinationCity, minSteps, maxSteps } = tcData.TC_08;
    await filtersAction.openBusResultsPage(sourceCity, destinationCity);

    await filtersAction.adjustMinFareSlider(Number(minSteps));
    await filtersAction.adjustMaxFareSlider(Number(maxSteps));

    const { minNow, maxNow } = await filtersAction.getSliderValues();
    const fares = await filtersAction.getDisplayedFares();
    expect(fares.length).toBeGreaterThan(0);

    for (const fare of fares) {
      expect(fare).toBeGreaterThanOrEqual(minNow);
      expect(fare).toBeLessThanOrEqual(maxNow);
    }
  });

  test('TC_09: Validate that the Non AC filter displays Non AC buses', async ({ page }) => {
    filtersAction = new BusFiltersPageAction(page);
    const { sourceCity, destinationCity, busType } = tcData.TC_09;
    await filtersAction.openBusResultsPage(sourceCity, destinationCity);

    await filtersAction.selectBusTypeFilter(busType);
    const count = await filtersAction.getResultsCount();
    expect(count).toBeGreaterThan(0);

    const displayedTypes = await filtersAction.getDisplayedBusTypes();
    expect(displayedTypes.length).toBeGreaterThan(0);
    for (const typeText of displayedTypes) {
      expect(typeText).toMatch(/non[\s-]*a\/?c/i);
    }
  });

  test('TC_10: Validate that Clear All resets bus type and fare filters', async ({ page }) => {
    filtersAction = new BusFiltersPageAction(page);
    const { sourceCity, destinationCity, busType } = tcData.TC_10;
    await filtersAction.openBusResultsPage(sourceCity, destinationCity);

    const initialCount = await filtersAction.getResultsCount();
    await filtersAction.selectBusTypeFilter(busType);
    const filteredCount = await filtersAction.getResultsCount();
    expect(filteredCount).toBeLessThanOrEqual(initialCount);

    await filtersAction.clearAllFilters();
    const restoredCount = await filtersAction.getResultsCount();
    expect(restoredCount).toBe(initialCount);
  });
});
