// Step Definitions for TrainByName.feature (connects English Gherkin steps to PageActionTrainByName methods)
const { Given, When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');

// 1. TC_01: Open Train by Name or Number page from home page
Given('user opens the ixigo Trains home page', async function () {
  await this.trainActions.openTrainSearchPage();
});

When('user clicks the Train by Name or Number card', async function () {
  await this.trainByNameActions.base.clickAndWaitForUrl(
    this.trainByNameActions.trainByNamePage.trainByNameTile,
    /\/trains\/name-number/i
  );
});

Then('Train by Name or Number page should open', async function () {
  await expect(this.page).toHaveURL(/\/trains\/name-number/i, { timeout: 20000 });
  await expect(this.trainByNameActions.trainByNamePage.searchInput).toBeVisible();
});

// 2. TC_02, TC_03 & TC_07: Excel Data-Driven Train Search (Number, Name, Vande Bharat)
Given('user opens Train by Name or Number page for Excel search', async function () {
  await this.trainByNameActions.openTrainByNamePage();
});

When('user searches every train in Excel file {string} sheet {string}', async function (file, sheet) {
  this.trainExcelUrls = await this.trainByNameActions.searchTrainsFromExcel(file, sheet);
});

Then('train details page should open for every Excel row', async function () {
  expect(this.trainExcelUrls.length).toBeGreaterThan(0);
  for (const url of this.trainExcelUrls) {
    expect(url).toMatch(/\/trains\/\d+/i);
  }
});

// 3. TC_04 & TC_08: JSON Data-Driven Suggestions (Partial Name & Case Letters)
Given('user opens Train by Name or Number page to check suggestions', async function () {
  await this.trainByNameActions.openTrainByNamePage();
});

When('user checks train names from JSON file {string}', async function (file) {
  this.trainJsonResult = await this.trainByNameActions.checkTrainSuggestionsFromJson(file);
});

Then('matching train suggestions should appear in the list', async function () {
  const { partial, lower, upper, data } = this.trainJsonResult;
  const partialRegex = new RegExp(data.partialSearch.expectedKeyword, 'i');
  const caseRegex = new RegExp(data.caseInsensitiveSearch.expectedKeyword, 'i');

  expect(partial.some((item) => partialRegex.test(item))).toBeTruthy();
  expect(lower.some((item) => caseRegex.test(item))).toBeTruthy();
  expect(upper.some((item) => caseRegex.test(item))).toBeTruthy();
});

// 4. TC_05: Train route and station timings shown
Given('user opens Train by Name or Number page to check route', async function () {
  await this.trainByNameActions.openTrainByNamePage();
});

When('user picks train {string} from the suggestions list', async function (trainNo) {
  await this.trainByNameActions.searchAndSelectTrain(trainNo, new RegExp(trainNo, 'i'));
});

Then('train route and station timings should be visible', async function () {
  await this.trainByNameActions.verifyRouteAndTimingsVisible();
});

// 5. TC_06: Running days of train shown
Given('user opens Train by Name or Number page to check running days', async function () {
  await this.trainByNameActions.openTrainByNamePage();
});

When('user opens train {string} details', async function (trainNo) {
  await this.trainByNameActions.searchAndSelectTrain(trainNo, new RegExp(trainNo, 'i'));
});

Then('running days of the train should be visible', async function () {
  await this.trainByNameActions.verifyRunningDaysVisible();
});

// 6. TC_09: Empty search box does not navigate
Given('user opens Train by Name or Number page with empty search box', async function () {
  await this.trainByNameActions.openTrainByNamePage();
});

When('user presses Enter without typing anything', async function () {
  await expect(this.trainByNameActions.trainByNamePage.searchInput).toHaveValue('');
  await this.trainByNameActions.submitWithEnter();
});

Then('user should stay on the Train by Name or Number page', async function () {
  await expect(this.page).toHaveURL('https://www.ixigo.com/trains/name-number');
  await expect(this.trainByNameActions.trainByNamePage.popularTrainsHeading).toBeVisible();
});
