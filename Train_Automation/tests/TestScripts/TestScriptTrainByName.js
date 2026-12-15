// tests/TestScripts/TestScriptTrainByName.js
const fs = require('fs');
const path = require('path');
const { test, expect } = require('@playwright/test');
const { PageActionTrainByName } = require('../PageAction/PageActionTrainByName');

const data = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, '../../testdata/trainByNameTestData.json'), 'utf-8')
);

test.describe('TC_TrainByName_06 (REQ_Train_06) - Train Search by Name or Number', () => {
  /** @type {PageActionTrainByName} */
  let nameAction;

  test.beforeEach(async ({ page }) => {
    nameAction = new PageActionTrainByName(page);
    await nameAction.navigateToTrainByNamePage();
  });

  // 1. Train by Name/No. page opens from the feature tile
  test('TC_01: Train by Name/No. page opens from feature tile', async ({ page }) => {
    await nameAction.openTrainsAndClickNameNumberTile();
    await expect(page).toHaveURL(/\/trains\/name-number/);
    await expect(nameAction.pageObj.trainSearchInput).toBeVisible();
  });

  // 2. User can search a train by number
  test('TC_02: User can search a train by number', async ({ page }) => {
    await nameAction.searchAndOpenTrain(data.validTrainNumber);
    await expect(page).toHaveURL(new RegExp(`/trains/${data.validTrainNumber}`));
    await expect(nameAction.pageObj.routeHeading).toContainText(data.validTrainNumber);
  });

  // 3. User can search a train by name
  test('TC_03: User can search a train by name', async ({ page }) => {
    await nameAction.searchAndOpenTrain(data.validTrainName);
    await expect(page).toHaveURL(/\/trains\/\d{5}/);
    await expect(nameAction.pageObj.routeHeading).toContainText(new RegExp(data.validTrainName, 'i'));
  });

  // 4. Suggestions appear for a part of the train name
  test('TC_04: Suggestions appear for a partial train name', async () => {
    await nameAction.typeTrainQuery(data.partialTrainName);
    const matching = nameAction.getMatchingSuggestions(data.partialTrainName);
    await expect(matching.first()).toBeVisible();
    expect(await matching.count()).toBeGreaterThan(0);
  });

  // 5. Train route and station timings are shown
  test('TC_05: Train route and station timings are shown', async () => {
    await nameAction.searchAndOpenTrain(data.validTrainNumber);
    await expect(nameAction.pageObj.scheduleTable).toBeVisible();
    await expect(nameAction.pageObj.scheduleRows.first()).toBeVisible();
    expect(await nameAction.pageObj.scheduleRows.count()).toBeGreaterThan(2);
    await expect(nameAction.pageObj.scheduleTable).toContainText(/\d{2}:\d{2}/);
  });

  // 6. Running days of the train are shown
  test('TC_06: Running days of the train are shown', async () => {
    await nameAction.searchAndOpenTrain(data.validTrainNumber);
    await expect(nameAction.pageObj.runsOnSection).toBeVisible();
    await expect(nameAction.pageObj.runsOnSection).toContainText(/Runs on:/i);
    await expect(nameAction.pageObj.runsOnSection).toContainText(/[SMTWTF]/);
  });

  // 7. User can search Vande Bharat trains by name
  test('TC_07: User can search Vande Bharat trains by name', async ({ page }) => {
    await nameAction.searchAndOpenTrain(data.vandeBharatName);
    await expect(page).toHaveURL(/\/trains\/\d{5}/);
    await expect(nameAction.pageObj.routeHeading).toContainText(/Vande Bharat/i);
  });

  // 8. Train name search is not case sensitive
  test('TC_08: Train name search is not case sensitive', async () => {
    await nameAction.typeTrainQuery(data.lowercaseName);
    await expect(nameAction.getMatchingSuggestions(data.validTrainName).first()).toBeVisible();
    const lowerFirst = await nameAction.getMatchingSuggestions(data.validTrainName).first().innerText();

    await nameAction.navigateToTrainByNamePage();
    await nameAction.typeTrainQuery(data.uppercaseName);
    await expect(nameAction.getMatchingSuggestions(data.validTrainName).first()).toBeVisible();
    const upperFirst = await nameAction.getMatchingSuggestions(data.validTrainName).first().innerText();

    expect(lowerFirst.toLowerCase()).toBe(upperFirst.toLowerCase());
  });

  // 9. (Negative) Search is not done when the field is empty
  test('TC_09: Search is not done when the field is empty', async ({ page }) => {
    await nameAction.pressEnterOnSearch();
    await expect(page).toHaveURL(/\/trains\/name-number$/);
    await expect(nameAction.pageObj.scheduleTable).toHaveCount(0);
  });

  // 10. (Negative) Invalid train name and special characters do not open train results
  test('TC_10: Invalid train name and special characters are not accepted', async ({ page }) => {
    for (const invalidQuery of data.invalidInputs) {
      await nameAction.typeTrainQuery(invalidQuery);
      await expect(nameAction.getMatchingSuggestions(invalidQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))).toHaveCount(0);
      await nameAction.pressEnterOnSearch();
      await expect(page).toHaveURL(/\/trains\/name-number$/);
    }
  });
});
