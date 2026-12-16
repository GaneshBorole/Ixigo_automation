// BDD/stepDefinitions/BusResultsParameterized.steps.js
import { Given, When, Then } from '@cucumber/cucumber';
import { expect as baseExpect } from '@playwright/test';
import { loadTestData, loadWorldExcelData } from '../../../utils/testDataReader.js';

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

function getActiveResultsRow(world, testCaseId) {
  if (testCaseId) {
    return getResultsRow(testCaseId);
  }
  if (world.excelRow) {
    return world.excelRow;
  }
  throw new Error('No Excel results test data loaded.');
}

async function verifySortedResults(world, row) {
  await expect(world.activeSortButton).toHaveClass(/\bprimary\b/);

  if (row.checkType === 'price_sort') {
    const fares = await world.busResultsAction.getOrganicFares();
    expect(fares.length).toBeGreaterThan(1);
    expect(world.busResultsAction.isMonotonic(fares)).toBeTruthy();
  } else if (row.checkType === 'seats_sort') {
    const seats = await world.busResultsAction.getOrganicAvailableSeats();
    expect(seats.length).toBeGreaterThan(1);
    expect(world.busResultsAction.isMonotonic(seats)).toBeTruthy();
  } else if (row.checkType === 'ratings_sort') {
    const ratings = await world.busResultsAction.getOrganicRatings();
    expect(ratings.length).toBeGreaterThan(1);
    expect(world.busResultsAction.isMonotonic(ratings)).toBeTruthy();
  } else if (row.checkType === 'departure_sort') {
    const depMins = await world.busResultsAction.getOrganicTimesInMinutes(
      world.busResultsAction.resultsPage.organicCardDepartureTimes
    );
    expect(depMins.length).toBeGreaterThan(1);
    expect(world.busResultsAction.isMonotonic(depMins)).toBeTruthy();
  } else if (row.checkType === 'arrival_sort') {
    const arrMins = await world.busResultsAction.getOrganicTimesInMinutes(
      world.busResultsAction.resultsPage.organicCardArrivalTimes
    );
    expect(arrMins.length).toBeGreaterThan(1);
  } else {
    throw new Error(`Unsupported sort checkType "${row.checkType}" for "${row.testCaseId}".`);
  }
}

async function verifyBusCardDetails(world, testCaseId) {
  const summary = await world.busResultsAction.getFirstOrganicCardSummary();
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
}

Given('the user navigates to the bus results page for results test case {string}', async function (testCaseId) {
  const { sourceCity, destinationCity } = getResultsRow(testCaseId);
  await this.busResultsAction.openBusResultsPage(sourceCity, destinationCity);
});

Given('the user navigates to the bus results page for results using Excel', async function (dataTable) {
  const { primaryRow } = loadWorldExcelData(this, dataTable);
  await this.busResultsAction.openBusResultsPage(primaryRow.sourceCity, primaryRow.destinationCity);
});

When('the user sorts bus results using Excel row {string}', async function (testCaseId) {
  const { sortLabel } = getResultsRow(testCaseId);
  this.activeSortButton = await this.busResultsAction.clickSortOption(sortLabel);
});

When('the user sorts bus results using loaded Excel data', async function () {
  const { sortLabel } = getActiveResultsRow(this);
  this.activeSortButton = await this.busResultsAction.clickSortOption(sortLabel);
});

Then('the sorted bus results should be ordered and highlighted for {string}', async function (testCaseId) {
  await verifySortedResults(this, getResultsRow(testCaseId));
});

Then('the sorted bus results should be ordered and highlighted from loaded Excel data', async function () {
  await verifySortedResults(this, getActiveResultsRow(this));
});

When('the user toggles the sort option twice using Excel row {string}', async function (testCaseId) {
  const { sortLabel } = getResultsRow(testCaseId);
  await this.busResultsAction.clickSortOption(sortLabel);
  this.firstPassFares = await this.busResultsAction.getOrganicFares();
  await this.busResultsAction.clickSortOption(sortLabel);
  this.secondPassFares = await this.busResultsAction.getOrganicFares();
});

When('the user toggles the sort option twice using loaded Excel data', async function () {
  const { sortLabel } = getActiveResultsRow(this);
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
  await verifyBusCardDetails(this, testCaseId);
});

Then('the bus card details should be displayed per JSON expectations', async function () {
  const row = getActiveResultsRow(this);
  await verifyBusCardDetails(this, this.testCaseId || row.testCaseId);
});

When('the user expands Bus details on the first bus card', async function () {
  await this.busResultsAction.openFirstBusDetails();
});

Then('additional bus details content should be visible', async function () {
  await expect(this.page.getByText(/Bus Route|Ratings & Reviews|Bus Safety Report/i).first()).toBeVisible({
    timeout: 15000,
  });
});
