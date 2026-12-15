// tests/TestScripts/TestScriptRunStatus.js
const fs = require('fs');
const path = require('path');
const { test, expect } = require('@playwright/test');
const { PageActionRunStatus } = require('../PageAction/PageActionRunStatus');

const data = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, '../../testdata/runStatusTestData.json'), 'utf-8')
);

test.describe('TC_RunStatus_04 (REQ_Train_04) - Live Train Running Status', () => {
  /** @type {PageActionRunStatus} */
  let runAction;

  test.beforeEach(async ({ page }) => {
    runAction = new PageActionRunStatus(page);
    await runAction.navigateToRunStatusPage();
  });

  // 1. Running Status page opens from the feature tile
  test('TC_01: Running Status page opens from feature tile', async ({ page }) => {
    await runAction.openTrainsAndClickRunStatusTile();
    await expect(page).toHaveURL(/\/trains\/train-running-status/);
    await expect(runAction.pageObj.trainInput).toBeVisible();
  });

  // 2. User can check live status with a valid train number
  test('TC_02: Check live status with a valid train number', async ({ page }) => {
    await runAction.searchAndSelectTrain(data.runStatus.validTrainNumber);
    await expect(page).toHaveURL(new RegExp(`/trains/${data.runStatus.validTrainNumber}/running-status`));
    await expect(runAction.pageObj.delayBanner).toBeVisible();
  });

  // 3. User can check live status by train name
  test('TC_03: Check live status by train name', async ({ page }) => {
    await runAction.searchAndSelectTrain(data.runStatus.validTrainName);
    await expect(page).toHaveURL(/\/trains\/\d{5}\/running-status/);
    await expect(runAction.pageObj.delayBanner).toBeVisible();
  });

  // 4. Current station, delay and last updated time are shown
  test('TC_04: Current station, delay and last updated time are shown', async () => {
    await runAction.searchAndSelectTrain(data.runStatus.validTrainNumber);
    await expect(runAction.pageObj.delayBanner).toBeVisible();
    await expect(runAction.pageObj.lastUpdatedText).toContainText(/Updated/i);
  });

  // 5. Running status can be checked for today's start date
  test('TC_05: Running status can be checked for today start date', async () => {
    await runAction.searchAndSelectTrain(data.runStatus.validTrainNumber);
    await runAction.selectStartDate('Today');
    await expect(runAction.pageObj.selectedDateItem).toContainText('Today');
  });

  // 6. Start date can be changed to yesterday
  test('TC_06: Start date can be changed to yesterday', async () => {
    await runAction.searchAndSelectTrain(data.runStatus.validTrainNumber);
    await runAction.selectStartDate('Yesterday');
    await expect(runAction.pageObj.selectedDateItem).toContainText('Yesterday');
  });

  // 7. All stations of the route are listed with timings
  test('TC_07: All stations of the route are listed with timings', async () => {
    await runAction.searchAndSelectTrain(data.runStatus.validTrainNumber);
    await expect(runAction.pageObj.routeRows.first()).toBeVisible();
    expect(await runAction.pageObj.routeRows.count()).toBeGreaterThan(2);
  });

  // 8. Status can be refreshed
  test('TC_08: Status refresh control responds cleanly', async ({ page }) => {
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await runAction.searchAndSelectTrain(data.runStatus.validTrainNumber);
    await runAction.clickElement(runAction.pageObj.refreshButton);
    await expect(runAction.pageObj.appDownloadPopup.or(runAction.pageObj.lastUpdatedText).first()).toBeVisible();
    expect(errors).toEqual([]);
  });

  // 9. Status is not checked when train field is empty
  test('TC_09: Status is not checked when train field is empty', async ({ page }) => {
    await runAction.clickElement(runAction.pageObj.checkLiveStatusButton);
    await expect(page).toHaveURL(/\/trains\/train-running-status$/);
  });

  // 10. 4 digit train number is not accepted
  test('TC_10: 4 digit train number is not accepted', async ({ page }) => {
    await runAction.typeText(runAction.pageObj.trainInput, '1234');
    await runAction.clickElement(runAction.pageObj.checkLiveStatusButton);
    await expect(page).toHaveURL(/\/trains\/train-running-status$/);
  });

  // 11. Non-existent train number shows proper handling (redirects back to search page)
  test('TC_11: Non-existent train number is rejected', async ({ page }) => {
    await runAction.typeText(runAction.pageObj.trainInput, data.runStatus.nonExistentTrainNumber);
    await expect(runAction.pageObj.suggestionTitle.filter({ hasText: data.runStatus.nonExistentTrainNumber })).toHaveCount(0);

    await runAction.openUrl(`/trains/${data.runStatus.nonExistentTrainNumber}/running-status`);
    await expect(page).toHaveURL(/\/trains\/train-running-status/);
  });

  // 12. Wrong train name is not accepted
  test('TC_12: Wrong train name is not accepted', async ({ page }) => {
    await runAction.typeText(runAction.pageObj.trainInput, 'XYZTrain');
    await expect(runAction.pageObj.suggestionTitle.filter({ hasText: /XYZTrain/i })).toHaveCount(0);
    await runAction.clickElement(runAction.pageObj.checkLiveStatusButton);
    await expect(page).toHaveURL(/\/trains\/train-running-status$/);
  });

  // 13. Special characters in the train field are handled
  test('TC_13: Special characters in train field are handled', async ({ page }) => {
    await runAction.typeText(runAction.pageObj.trainInput, '@#$%');
    await expect(runAction.pageObj.suggestionTitle.filter({ hasText: '@#$%' })).toHaveCount(0);
    await runAction.clickElement(runAction.pageObj.checkLiveStatusButton);
    await expect(page).toHaveURL(/\/trains\/train-running-status$/);
  });

  // 14. Train that does not run on selected day handles non-running days
  test('TC_14: Non-running day is omitted for non-daily train', async () => {
    await runAction.searchAndSelectTrain(data.runStatus.nonDailyTrainNumber);
    await expect(runAction.pageObj.delayBanner).toBeVisible();
    expect(await runAction.pageObj.dateItems.count()).toBeLessThanOrEqual(4);
  });

  // 15. Far future start date does not show running status
  test('TC_15: Far future start date is not available', async () => {
    await runAction.searchAndSelectTrain(data.runStatus.validTrainNumber);
    const farFutureItem = runAction.pageObj.dateItems.filter({ hasText: /2027|Next Month/i });
    await expect(farFutureItem).toHaveCount(0);
    expect(await runAction.pageObj.dateItems.count()).toBeLessThanOrEqual(4);
  });
});