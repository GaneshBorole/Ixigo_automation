// BDD/stepDefinitions/BusFiltersParameterized.steps.js
const { Given, When, Then } = require('@cucumber/cucumber');
const { expect: baseExpect } = require('@playwright/test');
const { loadTestData } = require('./dataReader.js');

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

Given('the user navigates to the bus results page for filters test case {string}', async function (testCaseId) {
  const { sourceCity, destinationCity } = getFilterRow(testCaseId);
  await this.busFiltersAction.openBusResultsPage(sourceCity, destinationCity);
  this.initialBusCount = await this.busFiltersAction.getResultsCount();
});

When('the user applies bus type filter using Excel row {string}', async function (testCaseId) {
  const { busType } = getFilterRow(testCaseId);
  await this.busFiltersAction.selectBusTypeFilter(busType);
});

Then('the displayed bus results should match the bus type in Excel row {string}', async function (testCaseId) {
  const { busType } = getFilterRow(testCaseId);
  const count = await this.busFiltersAction.getResultsCount();
  expect(count).toBeGreaterThan(0);

  const displayedTypes = await this.busFiltersAction.getDisplayedBusTypes();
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
});

When('the user applies multiple bus type filters using Excel row {string}', async function (testCaseId) {
  const { busType, secondBusType } = getFilterRow(testCaseId);
  await this.busFiltersAction.selectBusTypeFilter(busType);
  this.countAfterFirstFilter = await this.busFiltersAction.getResultsCount();
  await this.busFiltersAction.selectBusTypeFilter(secondBusType);
  this.countAfterBothFilters = await this.busFiltersAction.getResultsCount();
});

Then('the bus results should be filtered by both bus types in Excel row {string}', async function (testCaseId) {
  const { busType, secondBusType } = getFilterRow(testCaseId);
  expect(this.countAfterBothFilters).toBeGreaterThan(0);
  expect(this.countAfterBothFilters).toBeLessThanOrEqual(this.countAfterFirstFilter);

  const displayedTypes = await this.busFiltersAction.getDisplayedBusTypes();
  for (const typeText of displayedTypes) {
    if (busType.toLowerCase() === 'ac') {
      expect(typeText).toMatch(/\bAC\b/i);
      expect(typeText).not.toMatch(/non[\s-]*a\/?c/i);
    }
    expect(typeText.toLowerCase()).toContain(secondBusType.toLowerCase());
  }
});

Then('the bus type filter for {string} should be visibly highlighted per JSON styles', async function (testCaseId) {
  const { busType } = getFilterRow(testCaseId);
  const appearance = await this.busFiltersAction.getBusTypeButtonAppearance(busType);
  expect(appearance.className).toMatch(new RegExp(filtersJsonData.highlightStyles.activeClassRegex));
  expect(appearance.className).toMatch(new RegExp(filtersJsonData.highlightStyles.primaryClassRegex));
  expect(appearance.borderColor).toBe(filtersJsonData.highlightStyles.activeBorderColor);
});

When('the user adjusts the fare slider using Excel row {string}', async function (testCaseId) {
  const { sliderType, steps } = getFilterRow(testCaseId);
  const numSteps = Number(steps);
  if (sliderType === 'min') {
    this.sliderChange = await this.busFiltersAction.adjustMinFareSlider(numSteps);
  } else if (sliderType === 'max') {
    this.sliderChange = await this.busFiltersAction.adjustMaxFareSlider(numSteps);
  } else {
    throw new Error(`Unsupported sliderType "${sliderType}" for "${testCaseId}".`);
  }
});

Then('the fare slider value should change as expected for {string}', async function (testCaseId) {
  const { sliderType } = getFilterRow(testCaseId);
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
