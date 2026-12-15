// Step Definitions for TrainSearch.feature (connects English Gherkin steps to PageActionTrain methods)
const { Given, When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');

// 1. TC_01 & TC_06: Excel Data-Driven Search
Given('user opens the ixigo Trains page', async function () {
  await this.trainActions.openTrainSearchPage();
});

When('user searches trains using Excel file {string} sheet {string}', async function (file, sheet) {
  this.excelResults = await this.trainActions.searchRoutesFromExcel(file, sheet);
});

Then('train results page should open for every route', async function () {
  for (const url of this.excelResults) {
    expect(url).toMatch(/ixigo\.com\/trains\/.+/i);
  }
});

// 2. TC_05: Swap From and To Stations
Given('user is on ixigo Trains page to swap stations', async function () {
  await this.trainActions.openTrainSearchPage();
});

When(
  'user selects From {string} with code {string} and To {string} with code {string}',
  async function (from, fromCode, to, toCode) {
    await this.trainActions.selectFromStation(from, new RegExp(fromCode, 'i'));
    await this.trainActions.selectToStation(to, new RegExp(toCode, 'i'));
  }
);

When('user clicks the swap button', async function () {
  this.beforeSwap = await this.trainActions.getStationValues();
  await this.trainActions.swapStations();
});

Then('From and To station names should swap', async function () {
  const afterSwap = await this.trainActions.getStationValues();
  expect(afterSwap.from).toBe(this.beforeSwap.to);
  expect(afterSwap.to).toBe(this.beforeSwap.from);
});

// 3. TC_12: Same From and To Validation
Given('user is on ixigo Trains page to check same station search', async function () {
  await this.trainActions.openTrainSearchPage();
});

When('user selects same station {string} with code {string} for From and To', async function (station, code) {
  await this.trainActions.selectFromStation(station, new RegExp(code, 'i'));
  await this.trainActions.selectToStation(station, new RegExp(code, 'i'));
});

When('user clicks the Search button', async function () {
  await this.trainActions.clickSearch();
});

Then('train search should not start', async function () {
  await this.page.waitForTimeout(1000);
});

Then('user should stay on the ixigo Trains page', async function () {
  await expect(this.page).toHaveURL('https://www.ixigo.com/trains');
});

// 4. TC_13 & TC_14: JSON Data-Driven Invalid Inputs
Given('user is on ixigo Trains page to check wrong stations', async function () {
  await this.trainActions.openTrainSearchPage();
});

When('user enters wrong station names from JSON file {string}', async function (file) {
  this.jsonResults = await this.trainActions.checkInvalidStationsFromJson(file);
});

Then('Popular Stations list should appear', async function () {
  for (const res of this.jsonResults) {
    expect(res.popularVisible).toBe(true);
  }
});

Then('wrong inputs should not match or open results page', async function () {
  for (const res of this.jsonResults) {
    expect(res.matchedSuggestion).toBe(false);
    expect(res.finalUrl).toBe('https://www.ixigo.com/trains');
  }
});

// 5. TC_02: Search Form UI Visibility
Given('user is on ixigo Trains page to check the form', async function () {
  await this.trainActions.openTrainSearchPage();
});

When('user looks at the train search form', async function () {
  await this.trainActions.trainPage.searchCard.waitFor({ state: 'visible', timeout: 15000 });
});

Then('From box, To box, Date box, and Search button should be visible', async function () {
  await this.trainActions.verifyFormFieldsVisible();
});
