// BDD/stepDefinitions/BusResultsParameterized.steps.js
const { Given, When, Then } = require('@cucumber/cucumber');
const { expect: baseExpect } = require('@playwright/test');
const { loadTestData } = require('./dataReader.js');

const expect = baseExpect.configure({ timeout: 15000 });

const SHEET_NAME = 'BusResults';
const {
  jsonData: resultsJsonData,
  getExcelRow: getResultsRow,
} = loadTestData({
  jsonFile: 'busResultsData.json',
  excelFile: 'busResultsData.xlsx',
  sheetName: SHEET_NAME,
});

Given('the user navigates to the bus results page for results test case {string}', async function (testCaseId) {
  const { sourceCity, destinationCity } = getResultsRow(testCaseId);
  await this.busResultsAction.openBusResultsPage(sourceCity, destinationCity);
});

When('the user sorts bus results using Excel row {string}', async function (testCaseId) {
  const { sortLabel } = getResultsRow(testCaseId);
  this.activeSortButton = await this.busResultsAction.clickSortOption(sortLabel);
});

Then('the sorted bus results should be ordered and highlighted for {string}', async function (testCaseId) {
  const { checkType } = getResultsRow(testCaseId);
  await expect(this.activeSortButton).toHaveClass(/\bprimary\b/);

  if (checkType === 'price_sort') {
    const fares = await this.busResultsAction.getOrganicFares();
    expect(fares.length).toBeGreaterThan(1);
    expect(this.busResultsAction.isMonotonic(fares)).toBeTruthy();
  } else if (checkType === 'seats_sort') {
    const seats = await this.busResultsAction.getOrganicAvailableSeats();
    expect(seats.length).toBeGreaterThan(1);
    expect(this.busResultsAction.isMonotonic(seats)).toBeTruthy();
  } else if (checkType === 'ratings_sort') {
    const ratings = await this.busResultsAction.getOrganicRatings();
    expect(ratings.length).toBeGreaterThan(1);
    expect(this.busResultsAction.isMonotonic(ratings)).toBeTruthy();
  } else if (checkType === 'departure_sort') {
    const depMins = await this.busResultsAction.getOrganicTimesInMinutes(
      this.busResultsAction.resultsPage.organicCardDepartureTimes
    );
    expect(depMins.length).toBeGreaterThan(1);
    expect(this.busResultsAction.isMonotonic(depMins)).toBeTruthy();
  } else if (checkType === 'arrival_sort') {
    const arrMins = await this.busResultsAction.getOrganicTimesInMinutes(
      this.busResultsAction.resultsPage.organicCardArrivalTimes
    );
    expect(arrMins.length).toBeGreaterThan(1);
  } else {
    throw new Error(`Unsupported sort checkType "${checkType}" for "${testCaseId}".`);
  }
});

When('the user toggles the sort option twice using Excel row {string}', async function (testCaseId) {
  const { sortLabel } = getResultsRow(testCaseId);
  await this.busResultsAction.clickSortOption(sortLabel);
  this.firstPassFares = await this.busResultsAction.getOrganicFares();
  await this.busResultsAction.clickSortOption(sortLabel);
  this.secondPassFares = await this.busResultsAction.getOrganicFares();
});

Then('the bus fares should reverse between ascending and descending order', async function () {
  expect(this.firstPassFares.length).toBeGreaterThan(1);
  expect(this.secondPassFares.length).toBeGreaterThan(1);
  expect(this.busResultsAction.isMonotonic(this.firstPassFares)).toBeTruthy();
  expect(this.busResultsAction.isMonotonic(this.secondPassFares)).toBeTruthy();
  expect(this.firstPassFares[0] <= this.firstPassFares[this.firstPassFares.length - 1]).toBeTruthy();
  expect(this.secondPassFares[0] >= this.secondPassFares[this.secondPassFares.length - 1]).toBeTruthy();
});

Then('the bus card details should be displayed for {string} per JSON expectations', async function (testCaseId) {
  const summary = await this.busResultsAction.getFirstOrganicCardSummary();
  const fields = resultsJsonData.testCases[testCaseId]?.fields || [];

  for (const field of fields) {
    expect(summary[field]).toBeTruthy();
  }
  if (testCaseId === 'TC_08') {
    expect(summary.departureTime).toMatch(/^\d{1,2}:\d{2}$/);
    expect(summary.arrivalTime).toMatch(/^\d{1,2}:\d{2}$/);
    expect(summary.duration).toMatch(/\d+h/i);
  }
  if (testCaseId === 'TC_09') {
    expect(summary.fare).toMatch(/₹\s*\d+/);
    expect(summary.seatInfo).toMatch(/\d+\s+Seats?/i);
  }
});

When('the user expands Bus details on the first bus card', async function () {
  await this.busResultsAction.openFirstBusDetails();
});

Then('additional bus details content should be visible', async function () {
  await expect(this.page.getByText(/Bus Route|Ratings & Reviews|Bus Safety Report/i).first()).toBeVisible({
    timeout: 15000,
  });
});
