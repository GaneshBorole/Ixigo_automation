// Step Definitions for SeatAvailability.feature (connects English Gherkin steps to PageActionSeatAvailability methods)
const { Given, When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');
const { readJsonData } = require('../../tests/Utils/dataReader');

// 1. TC_01: Open Seat Availability page from home page
Given('user is on ixigo Trains page to open Seat Availability', async function () {
  await this.trainActions.openTrainSearchPage();
});

When('user clicks the Seat Availability card', async function () {
  await this.trainActions.base.clickAndWaitForUrl(
    this.seatAvailActions.seatAvailPage.seatAvailabilityTile,
    /\/trains\/train-seat-availability/i
  );
});

Then('Seat Availability page should open', async function () {
  await expect(this.page).toHaveURL(/\/trains\/train-seat-availability/i, { timeout: 20000 });
  await expect(this.seatAvailActions.seatAvailPage.pageHeading).toBeVisible();
});

// 2. TC_02 - TC_05: Excel Data-Driven Class Availability Checks (SL, 3A, CC, 2A)
Given('user is on Seat Availability page to check train classes', async function () {
  await this.seatAvailActions.openSeatAvailabilityPage();
});

When(
  'user checks seats for all classes in Excel file {string} sheet {string}',
  async function (file, sheet) {
    this.seatClassResults = await this.seatAvailActions.checkClassesFromExcel(file, sheet);
  }
);

Then('seat details should appear for all classes from Excel', async function () {
  expect(this.seatClassResults.length).toBeGreaterThan(0);
  for (const item of this.seatClassResults) {
    expect(item.count).toBeGreaterThan(0);
  }
});

// 3. TC_06 & TC_07: JSON Data-Driven Ticket Price & Seat Status Format Checks
Given('user is on Seat Availability page to check price and status', async function () {
  await this.seatAvailActions.openSeatAvailabilityPage();
});

When('user searches seats using route from JSON file {string}', async function (file) {
  await this.seatAvailActions.searchFromJsonConfig(file);
  this.seatCardTexts = await this.seatAvailActions.getAvailabilityCardTexts();
});

Then('ticket price in rupees should appear with seat status', async function () {
  expect(this.seatCardTexts.some((text) => /₹\s*\d+/.test(text))).toBeTruthy();
});

Then('seat status should appear in the right format', async function () {
  expect(
    this.seatCardTexts.some((text) =>
      /(AVL\s*\d+|WL\s*\d+|RAC\s*\d+|Available|Regret|Not Available|Train Cancelled)/i.test(text)
    )
  ).toBeTruthy();
});

// 4. TC_08: JSON Data-Driven Class Change Updates Seat Details
Given('user is on Seat Availability page to change train class', async function () {
  await this.seatAvailActions.openSeatAvailabilityPage();
});

When('user changes train class from JSON file {string}', async function (file) {
  const data = await this.seatAvailActions.searchFromJsonConfig(file);
  this.classSwitchData = data.classChange;
  this.classSwitchResult = await this.seatAvailActions.changeClassAndVerify(
    data.classChange.initialClass,
    data.classChange.updatedClass
  );
});

Then('new class and updated seat details should appear', async function () {
  expect(this.classSwitchResult.beforeClass).toMatch(
    new RegExp(`^${this.classSwitchData.initialClass}\\b`, 'i')
  );
  expect(this.classSwitchResult.afterClass).toMatch(
    new RegExp(`^${this.classSwitchData.updatedClass}\\b`, 'i')
  );
  expect(this.classSwitchResult.afterClass).not.toBe(this.classSwitchResult.beforeClass);
});

// 5. TC_09: JSON Data-Driven Swap Button on Seat Availability Page
Given('user is on Seat Availability page to swap stations', async function () {
  await this.seatAvailActions.openSeatAvailabilityPage();
});

When('user types stations from JSON file {string} and clicks swap', async function (file) {
  const { swapRoute } = readJsonData(file);
  await this.seatAvailActions.trainActions.selectFromStation(
    swapRoute.fromQuery,
    new RegExp(swapRoute.fromMatch, 'i')
  );
  await this.seatAvailActions.trainActions.selectToStation(
    swapRoute.toQuery,
    new RegExp(swapRoute.toMatch, 'i')
  );

  this.beforeSwap = await this.seatAvailActions.trainActions.getStationValues();
  await this.seatAvailActions.trainActions.swapStations();
});

Then('From and To values on Seat Availability page should swap', async function () {
  const after = await this.seatAvailActions.trainActions.getStationValues();
  expect(after.from).toBe(this.beforeSwap.to);
  expect(after.to).toBe(this.beforeSwap.from);
});
