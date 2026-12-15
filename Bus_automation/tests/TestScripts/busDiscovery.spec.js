// tests/TestScript/busDiscovery.spec.js
const { test, expect } = require('@playwright/test');
const { BaseClass } = require('../BaseLibrary/baseclass.js');
const { BusDiscoveryPageAction } = require('../PageAction/busDiscoveryPageAction.js');

const discoveryJson = BaseClass.readJsonData('busDiscoveryData.json');
const discoveryRows = BaseClass.readExcelData('busDiscoveryData.xlsx', 'BusDiscovery');
const tcData = Object.fromEntries(discoveryRows.map((row) => [row.testCaseId, row]));

test.describe(`${discoveryJson.suite} - Departure Time, Boarding/Dropping & Operator Discovery (${discoveryJson.requirement})`, () => {
  /** @type {BusDiscoveryPageAction} */
  let discoveryAction;

  test('TC_01: Validate that Before 10 AM displays buses departing before 10 AM', async ({ page }) => {
    discoveryAction = new BusDiscoveryPageAction(page);
    const { sourceCity, destinationCity, slotLabel, startMinute, endMinute } = tcData.TC_01;
    await discoveryAction.openBusResultsPage(sourceCity, destinationCity);

    await discoveryAction.selectDepartureTimeSlot(slotLabel);
    const count = await discoveryAction.getResultsCount();
    expect(count).toBeGreaterThan(0);

    const minutes = await discoveryAction.getDisplayedDepartureMinutes();
    expect(minutes.length).toBeGreaterThan(0);
    for (const m of minutes) {
      expect(m).toBeGreaterThanOrEqual(Number(startMinute));
      expect(m).toBeLessThanOrEqual(Number(endMinute));
    }
  });

  test('TC_02: Validate that 10 AM - 5 PM displays buses departing within range', async ({ page }) => {
    discoveryAction = new BusDiscoveryPageAction(page);
    const { sourceCity, destinationCity, slotLabel, startMinute, endMinute } = tcData.TC_02;
    await discoveryAction.openBusResultsPage(sourceCity, destinationCity);

    await discoveryAction.selectDepartureTimeSlot(slotLabel);
    const count = await discoveryAction.getResultsCount();
    expect(count).toBeGreaterThan(0);

    const minutes = await discoveryAction.getDisplayedDepartureMinutes();
    expect(minutes.length).toBeGreaterThan(0);
    for (const m of minutes) {
      expect(m).toBeGreaterThanOrEqual(Number(startMinute));
      expect(m).toBeLessThanOrEqual(Number(endMinute));
    }
  });

  test('TC_03: Validate that 5 PM - 11 PM displays buses departing within range', async ({ page }) => {
    discoveryAction = new BusDiscoveryPageAction(page);
    const { sourceCity, destinationCity, slotLabel, startMinute, endMinute } = tcData.TC_03;
    await discoveryAction.openBusResultsPage(sourceCity, destinationCity);

    await discoveryAction.selectDepartureTimeSlot(slotLabel);
    const count = await discoveryAction.getResultsCount();
    expect(count).toBeGreaterThan(0);

    const minutes = await discoveryAction.getDisplayedDepartureMinutes();
    expect(minutes.length).toBeGreaterThan(0);
    for (const m of minutes) {
      expect(m).toBeGreaterThanOrEqual(Number(startMinute));
      expect(m).toBeLessThanOrEqual(Number(endMinute));
    }
  });

  test('TC_04: Validate that After 11 PM displays buses departing after 11 PM', async ({ page }) => {
    discoveryAction = new BusDiscoveryPageAction(page);
    const { sourceCity, destinationCity, slotLabel, startMinute, endMinute } = tcData.TC_04;
    await discoveryAction.openBusResultsPage(sourceCity, destinationCity);

    await discoveryAction.selectDepartureTimeSlot(slotLabel);
    const count = await discoveryAction.getResultsCount();
    expect(count).toBeGreaterThan(0);

    const minutes = await discoveryAction.getDisplayedDepartureMinutes();
    expect(minutes.length).toBeGreaterThan(0);
    for (const m of minutes) {
      expect(m).toBeGreaterThanOrEqual(Number(startMinute));
      expect(m).toBeLessThanOrEqual(Number(endMinute));
    }
  });

  test('TC_05: Validate that a popular boarding or dropping point can be selected', async ({ page }) => {
    discoveryAction = new BusDiscoveryPageAction(page);
    const { sourceCity, destinationCity, tabName, pillIndex } = tcData.TC_05;
    await discoveryAction.openBusResultsPage(sourceCity, destinationCity);

    await discoveryAction.selectPopularTab(tabName);
    const { pill, cleanText } = await discoveryAction.selectPopularFilterPill(Number(pillIndex));

    expect(cleanText.length).toBeGreaterThan(0);
    await expect(pill).toHaveClass(/\bactive\b/);
    await expect(discoveryAction.discoveryPage.clearAllButton).toBeEnabled();
  });

  test('TC_06: Validate that results match the selected boarding or dropping point', async ({ page }) => {
    discoveryAction = new BusDiscoveryPageAction(page);
    const { sourceCity, destinationCity, tabName, pillIndex } = tcData.TC_06;
    await discoveryAction.openBusResultsPage(sourceCity, destinationCity);

    const initialCount = await discoveryAction.getResultsCount();
    await discoveryAction.selectPopularTab(tabName);
    await discoveryAction.selectPopularFilterPill(Number(pillIndex));

    const filteredCount = await discoveryAction.getResultsCount();
    expect(filteredCount).toBeGreaterThan(0);
    expect(filteredCount).toBeLessThanOrEqual(initialCount);
  });

  test('TC_07: Validate that the Operators tab displays available operators', async ({ page }) => {
    discoveryAction = new BusDiscoveryPageAction(page);
    const { sourceCity, destinationCity, tabName } = tcData.TC_07;
    await discoveryAction.openBusResultsPage(sourceCity, destinationCity);

    await discoveryAction.selectPopularTab(tabName);
    const operators = await discoveryAction.getPopularFilterPillTexts();
    expect(operators.length).toBeGreaterThan(0);
  });

  test('TC_08: Validate that selecting an operator filters the bus results', async ({ page }) => {
    discoveryAction = new BusDiscoveryPageAction(page);
    const { sourceCity, destinationCity, tabName, pillIndex } = tcData.TC_08;
    await discoveryAction.openBusResultsPage(sourceCity, destinationCity);

    const initialCount = await discoveryAction.getResultsCount();
    await discoveryAction.selectPopularTab(tabName);
    const { cleanText } = await discoveryAction.selectPopularFilterPill(Number(pillIndex));

    const filteredCount = await discoveryAction.getResultsCount();
    expect(filteredCount).toBeGreaterThan(0);
    expect(filteredCount).toBeLessThanOrEqual(initialCount);

    const displayedOperators = await discoveryAction.getDisplayedOperators();
    expect(displayedOperators.length).toBeGreaterThan(0);
    const prefix = cleanText.slice(0, Math.min(cleanText.length, 10)).toLowerCase();
    for (const operatorName of displayedOperators) {
      expect(operatorName.toLowerCase()).toContain(prefix);
    }
  });

  test('TC_09: Validate that sidebar Boarding Point and Dropping Point sections expand', async ({ page }) => {
    discoveryAction = new BusDiscoveryPageAction(page);
    const { sourceCity, destinationCity, sectionName, secondSectionName } = tcData.TC_09;
    await discoveryAction.openBusResultsPage(sourceCity, destinationCity);

    await discoveryAction.expandSidebarSection(sectionName);
    await expect(discoveryAction.discoveryPage.sidebarCollapsibleHeader(sectionName)).toBeVisible();

    await discoveryAction.expandSidebarSection(secondSectionName);
    await expect(discoveryAction.discoveryPage.sidebarCollapsibleHeader(secondSectionName)).toBeVisible();
  });

  test('TC_10: Validate that Clear All resets departure and discovery filters', async ({ page }) => {
    discoveryAction = new BusDiscoveryPageAction(page);
    const { sourceCity, destinationCity, slotLabel } = tcData.TC_10;
    await discoveryAction.openBusResultsPage(sourceCity, destinationCity);

    const initialCount = await discoveryAction.getResultsCount();
    await discoveryAction.selectDepartureTimeSlot(slotLabel);
    const filteredCount = await discoveryAction.getResultsCount();
    expect(filteredCount).toBeLessThanOrEqual(initialCount);

    await discoveryAction.clearAllFilters();
    const restoredCount = await discoveryAction.getResultsCount();
    expect(restoredCount).toBe(initialCount);
  });
});
