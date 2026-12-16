// BDD/stepDefinitions/SeatAvailability.steps.js
import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import {
  readJson,
  readExcel,
  readExcelRowsFromDataTable,
} from '../../../utils/testDataReader.js';

const AVAILABILITY_STATUS_REGEX = /(AVL|RAC|WL|PQWL|RLWL|GNWL|TQWL|Available|Not Available|Regret|Train Departed)/i;

Given('I am on the ixigo Seat Availability page', async function () {
  await this.seatAvailAction.navigateToSeatAvailPage();
});

When('I open the ixigo Trains page and click the Seat Availability feature tile', async function () {
  await this.seatAvailAction.openTrainsAndClickSeatAvailTile();
});

When('I search seat availability using route from JSON', async function () {
  const route = readJson('seatAvailTestData.json').route;
  await this.seatAvailAction.searchSeatAvailability(route.origin, route.destination, true);
});

When('I search seat availability using row {int} from Excel sheet {string}', async function (rowNum, sheetName) {
  const row = readExcel('seatAvailTestData.xlsx', sheetName)[rowNum - 1];
  await this.seatAvailAction.searchSeatAvailability(row.origin, row.destination, row.quickOption === 'Tomorrow');
});

When('I select the {string} travel class from JSON', async function (classKey) {
  const classCode = readJson('seatAvailTestData.json').classes[classKey];
  this.selectedClassCard = await this.seatAvailAction.selectClassCard(classCode);
});

When('I switch travel class from {string} to {string} using JSON', async function (fromKey, toKey) {
  const classes = readJson('seatAvailTestData.json').classes;
  this.previousClassCard = await this.seatAvailAction.selectClassCard(classes[fromKey]);
  this.previousDrawerText = await this.seatAvailAction.getSelectedDrawerText();

  this.updatedClassCard = await this.seatAvailAction.selectClassCard(classes[toKey]);
  this.updatedDrawerText = await this.seatAvailAction.getSelectedDrawerText();
});

When('I click Check Availability with empty origin and destination', async function () {
  await this.seatAvailAction.submitEmptySearch();
});

When('I submit same origin and destination from row {int} of Excel sheet {string}', async function (rowNum, sheetName) {
  const row = readExcel('seatAvailTestData.xlsx', sheetName)[rowNum - 1];
  await this.seatAvailAction.submitSameOriginAndDestination(row.origin);
});

Then('the Seat Availability search page should open', async function () {
  await expect(this.page).toHaveURL(/\/trains\/train-seat-availability/);
  await expect(this.seatAvailAction.pageObj.originInput).toBeVisible();
  await expect(this.seatAvailAction.pageObj.destinationInput).toBeVisible();
});

Then('seat availability details should load for {string} class', async function (classKey) {
  const classCode = readJson('seatAvailTestData.json').classes[classKey];
  await expect(this.selectedClassCard).toBeVisible();
  await expect(this.selectedClassCard).toContainText(new RegExp(`^${classCode}\\b`));
  await expect(this.seatAvailAction.pageObj.bookButtons.first()).toBeVisible();
});

Then('fare should be displayed with the seat availability', async function () {
  const classCode = readJson('seatAvailTestData.json').classes.sleeper;
  const fareCard = this.seatAvailAction.pageObj.getClassCardWithFare(classCode).first();
  await expect(fareCard).toBeVisible();
  await expect(fareCard).toContainText(/₹\s*\d+/);
});

Then('availability should be displayed in a valid status format', async function () {
  const classCode = readJson('seatAvailTestData.json').classes.sleeper;
  const card = this.seatAvailAction.pageObj.getClassCard(classCode).first();
  await expect(card).toBeVisible();
  await expect(card).toContainText(AVAILABILITY_STATUS_REGEX);
});

Then('seat availability should update for the selected class', async function () {
  await expect(this.previousClassCard).not.toHaveClass(/_selected_/);
  await expect(this.updatedClassCard).toHaveClass(/_selected_/);
  expect(this.updatedDrawerText).not.toBe(this.previousDrawerText);
});

Then('the Seat Availability validation error {string} from JSON should appear', async function (errorKey) {
  const expectedError = readJson('seatAvailTestData.json').negative[errorKey];
  await expect(this.page).toHaveURL(/\/trains\/train-seat-availability$/);
  await expect(this.seatAvailAction.pageObj.getValidationMessage(expectedError)).toBeVisible();
});

Then('the same station validation error from row {int} of Excel sheet {string} should appear', async function (rowNum, sheetName) {
  const row = readExcel('seatAvailTestData.xlsx', sheetName)[rowNum - 1];
  await expect(this.page).toHaveURL(/\/trains\/train-seat-availability$/);
  await expect(this.seatAvailAction.pageObj.getValidationMessage(row.expectedError)).toBeVisible();
});

When('I search seat availability from Excel DataTable cells', async function (dataTable) {
  const entries = readExcelRowsFromDataTable(dataTable);
  const classCode = readJson('seatAvailTestData.json').classes.sleeper;
  this.seatDataTableCount = 0;

  for (let i = 0; i < entries.length; i++) {
    if (i > 0) {
      await this.seatAvailAction.navigateToSeatAvailPage();
    }
    const { value, row } = entries[i];
    const origin = (row.origin || value).trim();
    const destination = (row.destination || 'LKO').trim();
    const useTomorrow = (row.quickOption || 'Tomorrow').trim() === 'Tomorrow';

    await this.seatAvailAction.searchSeatAvailability(origin, destination, useTomorrow);
    const fareCard = this.seatAvailAction.pageObj.getClassCardWithFare(classCode).first();
    await expect(fareCard).toBeVisible();
    await expect(fareCard).toContainText(/₹\s*\d+/);
    this.seatDataTableCount++;
  }
});

Then('fare should be displayed for all Excel DataTable seat searches', async function () {
  expect(this.seatDataTableCount).toBeGreaterThan(0);
});

When('I submit same origin and destination from Excel DataTable cells', async function (dataTable) {
  const entries = readExcelRowsFromDataTable(dataTable);
  const defaultError = readJson('seatAvailTestData.json').negative.sameStationError;
  this.sameStationDataTableCount = 0;

  for (let i = 0; i < entries.length; i++) {
    if (i > 0) {
      await this.seatAvailAction.navigateToSeatAvailPage();
    }
    const { value, row } = entries[i];
    const station = (value || row.origin || row.sameStation).trim();
    const expectedError = (row.expectedError || row.expectedSameStationError || defaultError).trim();

    await this.seatAvailAction.submitSameOriginAndDestination(station);
    await expect(this.page).toHaveURL(/\/trains\/train-seat-availability$/);
    await expect(this.seatAvailAction.pageObj.getValidationMessage(expectedError)).toBeVisible();
    this.sameStationDataTableCount++;
  }
});

Then('same station validation error should appear for all Excel DataTable cells', async function () {
  expect(this.sameStationDataTableCount).toBeGreaterThan(0);
  await expect(this.page).toHaveURL(/\/trains\/train-seat-availability$/);
});
