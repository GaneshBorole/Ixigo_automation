// BDD/stepDefinitions/BusFiltersParameterized.steps.js
import { Given, When, Then } from '@cucumber/cucumber';
import { expect as baseExpect } from '@playwright/test';
import { loadTestData, loadWorldExcelData } from '../../../utils/testDataReader.js';

const expect = baseExpect.configure({ timeout: 15000 });

const SHEET_NAME = 'BusFilters';
const {
  jsonData: filtersJsonData,
  getExcelRow: getFilterRow,
} = loadTestData({
  jsonFile: 'busFiltersData.json',
  excelFile: 'busFiltersData.xlsx',
  sheetName: SHEET_NAME,
});

function getActiveFilterRow(world, testCaseId) {
  if (testCaseId) {
    return getFilterRow(testCaseId);
  }
  if (world.excelRow) {
    return world.excelRow;
  }
  throw new Error('No Excel filter test data loaded.');
}

async function openFilterResultsPage(world, row) {
  await world.busFiltersAction.openBusResultsPage(row.sourceCity, row.destinationCity);
  world.initialBusCount = await world.busFiltersAction.getResultsCount();
}

async function verifyDisplayedBusType(world, busType) {
  const count = await world.busFiltersAction.getResultsCount();
  expect(count).toBeGreaterThan(0);

  const displayedTypes = await world.busFiltersAction.getDisplayedBusTypes();
  expect(displayedTypes.length).toBeGreaterThan(0);

  for (const typeText of displayedTypes) {
    if (busType.toLowerCase() === 'ac') {
      expect(typeText).toMatch(/\bAC\b/i);
      expect(typeText).not.toMatch(/non[\s-]*a\/?c/i);
    } else if (busType.toLowerCase() === 'non ac') {
      expect(typeText).toMatch(/non[\s-]*a\/?c/i);
    } else if (busType.toLowerCase() === 'seater') {
      expect(typeText).toMatch(/(seater|semi[\s-]*sleeper)/i);
    } else {
      expect(typeText.toLowerCase()).toContain(busType.toLowerCase());
    }
  }
}

async function verifyMultipleBusTypes(world, busType, secondBusType) {
  expect(world.countAfterBothFilters).toBeGreaterThan(0);
  expect(world.countAfterBothFilters).toBeLessThanOrEqual(world.countAfterFirstFilter);

  const displayedTypes = await world.busFiltersAction.getDisplayedBusTypes();
  for (const typeText of displayedTypes) {
    if (busType.toLowerCase() === 'ac') {
      expect(typeText).toMatch(/\bAC\b/i);
      expect(typeText).not.toMatch(/non[\s-]*a\/?c/i);
    }
    expect(typeText.toLowerCase()).toContain(secondBusType.toLowerCase());
  }
}

async function applyFareSlider(world, row) {
  const numSteps = Number(row.steps);
  if (row.sliderType === 'min') {
    world.sliderChange = await world.busFiltersAction.adjustMinFareSlider(numSteps);
  } else if (row.sliderType === 'max') {
    world.sliderChange = await world.busFiltersAction.adjustMaxFareSlider(numSteps);
  } else {
    throw new Error(`Unsupported sliderType "${row.sliderType}" for "${row.testCaseId}".`);
  }
}

Given('the user navigates to the bus results page for filters test case {string}', async function (testCaseId) {
  await openFilterResultsPage(this, getFilterRow(testCaseId));
});

Given('the user navigates to the bus results page for filters using Excel', async function (dataTable) {
  const { primaryRow } = loadWorldExcelData(this, dataTable);
  await openFilterResultsPage(this, primaryRow);
});

When('the user applies bus type filter using Excel row {string}', async function (testCaseId) {
  const { busType } = getFilterRow(testCaseId);
  await this.busFiltersAction.selectBusTypeFilter(busType);
});

When('the user applies bus type filter using loaded Excel data', async function () {
  const { busType } = getActiveFilterRow(this);
  await this.busFiltersAction.selectBusTypeFilter(busType);
});

Then('the displayed bus results should match the bus type in Excel row {string}', async function (testCaseId) {
  const { busType } = getFilterRow(testCaseId);
  await verifyDisplayedBusType(this, busType);
});

Then('the displayed bus results should match the bus type from loaded Excel data', async function () {
  const { busType } = getActiveFilterRow(this);
  await verifyDisplayedBusType(this, busType);
});

When('the user applies multiple bus type filters using Excel row {string}', async function (testCaseId) {
  const { busType, secondBusType } = getFilterRow(testCaseId);
  await this.busFiltersAction.selectBusTypeFilter(busType);
  this.countAfterFirstFilter = await this.busFiltersAction.getResultsCount();
  await this.busFiltersAction.selectBusTypeFilter(secondBusType);
  this.countAfterBothFilters = await this.busFiltersAction.getResultsCount();
});

When('the user applies multiple bus type filters using loaded Excel data', async function () {
  const { busType, secondBusType } = getActiveFilterRow(this);
  await this.busFiltersAction.selectBusTypeFilter(busType);
  this.countAfterFirstFilter = await this.busFiltersAction.getResultsCount();
  await this.busFiltersAction.selectBusTypeFilter(secondBusType);
  this.countAfterBothFilters = await this.busFiltersAction.getResultsCount();
});

Then('the bus results should be filtered by both bus types in Excel row {string}', async function (testCaseId) {
  const { busType, secondBusType } = getFilterRow(testCaseId);
  await verifyMultipleBusTypes(this, busType, secondBusType);
});

Then('the bus results should be filtered by both bus types from loaded Excel data', async function () {
  const { busType, secondBusType } = getActiveFilterRow(this);
  await verifyMultipleBusTypes(this, busType, secondBusType);
});

Then('the bus type filter for {string} should be visibly highlighted per JSON styles', async function (testCaseId) {
  const { busType } = getFilterRow(testCaseId);
  const appearance = await this.busFiltersAction.getBusTypeButtonAppearance(busType);
  expect(appearance.className).toMatch(new RegExp(filtersJsonData.highlightStyles.activeClassRegex));
  expect(appearance.className).toMatch(new RegExp(filtersJsonData.highlightStyles.primaryClassRegex));
  expect(appearance.borderColor).toBe(filtersJsonData.highlightStyles.activeBorderColor);
});

Then('the bus type filter should be visibly highlighted per JSON styles', async function () {
  const { busType } = getActiveFilterRow(this);
  const appearance = await this.busFiltersAction.getBusTypeButtonAppearance(busType);
  expect(appearance.className).toMatch(new RegExp(filtersJsonData.highlightStyles.activeClassRegex));
  expect(appearance.className).toMatch(new RegExp(filtersJsonData.highlightStyles.primaryClassRegex));
  expect(appearance.borderColor).toBe(filtersJsonData.highlightStyles.activeBorderColor);
});

When('the user adjusts the fare slider using Excel row {string}', async function (testCaseId) {
  await applyFareSlider(this, getFilterRow(testCaseId));
});

When('the user adjusts the fare slider using loaded Excel data', async function () {
  await applyFareSlider(this, getActiveFilterRow(this));
});

Then('the fare slider value should change as expected for {string}', async function (testCaseId) {
  const { sliderType } = getFilterRow(testCaseId);
  if (sliderType === 'min') {
    expect(this.sliderChange.after).toBeGreaterThan(this.sliderChange.before);
  } else {
    expect(this.sliderChange.after).toBeLessThan(this.sliderChange.before);
  }
});

Then('the fare slider value should change as expected from loaded Excel data', async function () {
  const { sliderType } = getActiveFilterRow(this);
  if (sliderType === 'min') {
    expect(this.sliderChange.after).toBeGreaterThan(this.sliderChange.before);
  } else {
    expect(this.sliderChange.after).toBeLessThan(this.sliderChange.before);
  }
});

When('the user adjusts both fare sliders using Excel row {string}', async function (testCaseId) {
  const { minSteps, maxSteps } = getFilterRow(testCaseId);
  await this.busFiltersAction.adjustMinFareSlider(Number(minSteps));
  await this.busFiltersAction.adjustMaxFareSlider(Number(maxSteps));
});

When('the user adjusts both fare sliders using loaded Excel data', async function () {
  const { minSteps, maxSteps } = getActiveFilterRow(this);
  await this.busFiltersAction.adjustMinFareSlider(Number(minSteps));
  await this.busFiltersAction.adjustMaxFareSlider(Number(maxSteps));
});

Then('all displayed bus fares should fall within the selected slider range', async function () {
  const { minNow, maxNow } = await this.busFiltersAction.getSliderValues();
  const fares = await this.busFiltersAction.getDisplayedFares(10, minNow, maxNow);
  expect(fares.length).toBeGreaterThan(0);
  for (const fare of fares) {
    expect(fare).toBeGreaterThanOrEqual(minNow);
    expect(fare).toBeLessThanOrEqual(maxNow);
  }
});

When('the user resets all bus filters', async function () {
  await this.busFiltersAction.clearAllFilters();
});

Then('all bus filters should be cleared and the initial bus count restored', async function () {
  await expect.poll(() => this.busFiltersAction.getResultsCount(), { timeout: 10000 }).toBe(this.initialBusCount);
});
