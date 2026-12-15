// Playwright test suite for Train Search by Name or Number (reads data paths from TrainByName.feature)
const { test, expect } = require('@playwright/test');
const { PageActionTrainByName } = require('../PageAction/PageActionTrainByName');
const { readExcelData, readJsonData, getDataPathsFromFeature } = require('../Utils/dataReader');

// Get Excel and JSON paths from TrainByName.feature so changing paths never requires editing JS code
const { excelPath, sheetName, jsonPath } = getDataPathsFromFeature('TrainByName.feature');
const excelRows = readExcelData(excelPath, sheetName);
const jsonData = readJsonData(jsonPath);

test.describe('TC_TrainByName_06 (REQ_Train_06) - Train Search by Name or Number', () => {
  /** @type {PageActionTrainByName} */
  let trainByName;

  // Before each test case: create PageActionTrainByName for the fresh browser tab
  test.beforeEach(async ({ page }) => {
    trainByName = new PageActionTrainByName(page);
  });

  test('TC_01: Validate that Train by Name/No. page opens from the feature tile', async ({ page }) => {
    await trainByName.openViaFeatureTile();
    await expect(page).toHaveURL(/\/trains\/name-number/i);
    await expect(trainByName.trainByNamePage.searchInput).toBeVisible();
  });

  for (const row of excelRows) {
    test(`${row.tcId}: Validate ${row.description} (Excel)`, async ({ page }) => {
      await trainByName.openTrainByNamePage();
      await trainByName.searchAndSelectTrain(String(row.query), new RegExp(row.matchText, 'i'));
      await expect(page).toHaveURL(/\/trains\/\d+/i);
    });
  }

  test('TC_04: Validate that suggestions appear for a part of the train name (JSON)', async () => {
    await trainByName.openTrainByNamePage();
    await trainByName.searchTrainQuery(jsonData.partialSearch.query);
    const suggestions = await trainByName.getTrainSuggestions();
    const expectedRegex = new RegExp(jsonData.partialSearch.expectedKeyword, 'i');
    expect(suggestions.length).toBeGreaterThan(0);
    expect(suggestions.some((item) => expectedRegex.test(item))).toBeTruthy();
  });

  test('TC_05: Validate that train route and station timings are shown', async () => {
    await trainByName.openTrainByNamePage();
    await trainByName.searchAndSelectTrain('12951', /12951/);
    await trainByName.verifyRouteAndTimingsVisible();
  });

  test('TC_06: Validate that running days of the train are shown', async () => {
    await trainByName.openTrainByNamePage();
    await trainByName.searchAndSelectTrain('12951', /12951/);
    await trainByName.verifyRunningDaysVisible();
  });

  test('TC_08: Validate that train name search is not case sensitive (JSON)', async () => {
    await trainByName.openTrainByNamePage();

    await trainByName.searchTrainQuery(jsonData.caseInsensitiveSearch.lowerQuery);
    const lowerSuggestions = await trainByName.getTrainSuggestions();

    await trainByName.searchTrainQuery(jsonData.caseInsensitiveSearch.upperQuery);
    const upperSuggestions = await trainByName.getTrainSuggestions();

    const expectedRegex = new RegExp(jsonData.caseInsensitiveSearch.expectedKeyword, 'i');
    expect(lowerSuggestions.some((item) => expectedRegex.test(item))).toBeTruthy();
    expect(upperSuggestions.some((item) => expectedRegex.test(item))).toBeTruthy();
  });

  test('TC_09: Validate that search is not done when the field is empty', async ({ page }) => {
    await trainByName.openTrainByNamePage();
    await expect(trainByName.trainByNamePage.searchInput).toHaveValue('');
    await trainByName.submitWithEnter();
    await expect(page).toHaveURL('https://www.ixigo.com/trains/name-number');
    await expect(trainByName.trainByNamePage.popularTrainsHeading).toBeVisible();
  });
});
