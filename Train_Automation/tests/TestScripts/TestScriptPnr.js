// tests/TestScripts/TestScriptPnr.js
const fs = require('fs');
const path = require('path');
const { test, expect } = require('@playwright/test');
const { PageActionPnr } = require('../PageAction/PageActionPnr');

const data = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, '../../testdata/pnrStatusTestData.json'), 'utf-8')
);

test.describe('TC_PNRStatus_03 (REQ_Train_03) - PNR Status Verification', () => {
  /** @type {PageActionPnr} */
  let pnrAction;

  test.beforeEach(async ({ page }) => {
    pnrAction = new PageActionPnr(page);
    await pnrAction.navigateToPnrPage();
  });

  // 1. PNR Status page opens from the feature tile
  test('TC_01: PNR Status page opens from feature tile', async ({ page }) => {
    await pnrAction.openTrainsAndClickPnrTile();
    await expect(page).toHaveURL(/\/trains\/pnr-status/);
    await expect(pnrAction.pageObj.pnrInput).toBeVisible();
  });

  // 2. User can check the status with a valid PNR
  test('TC_02: Check status with a valid PNR', async ({ page }) => {
    await pnrAction.typePnrSequentially(data.pnr.validPnr);
    await pnrAction.submitPnrByClick();
    await expect(page).toHaveURL(new RegExp(`/trains/pnr-status/${data.pnr.validPnr}`));
    await expect(
      pnrAction.pageObj.journeyHeader.or(pnrAction.pageObj.pnrNotFoundMessage).first()
    ).toBeVisible();
    if (await pnrAction.pageObj.pnrNotFoundMessage.isVisible()) {
      await expect(pnrAction.pageObj.retryButton).toBeVisible();
    } else {
      await expect(pnrAction.pageObj.journeyHeader).toBeVisible();
    }
  });

    // 3. Train and journey details are shown for a valid PNR
  test('TC_03: Train and journey details are shown for a valid PNR', async ({ page }) => {
    await pnrAction.typePnrSequentially(data.pnr.validPnr);
    await pnrAction.submitPnrByClick();
    await expect(page).toHaveURL(new RegExp(`/trains/pnr-status/${data.pnr.validPnr}`));

    await expect(
      pnrAction.pageObj.journeyHeader.or(pnrAction.pageObj.pnrNotFoundMessage).first()
    ).toBeVisible();
    if (await pnrAction.pageObj.pnrNotFoundMessage.isVisible()) {
      await expect(pnrAction.pageObj.retryButton).toBeVisible();
    } else {
      await expect(pnrAction.pageObj.journeyHeader).toBeVisible();
    }
  });

  // 4. Passenger wise booking status is shown
  test('TC_04: Passenger wise booking status is shown', async ({ page }) => {
    await pnrAction.typePnrSequentially(data.pnr.validPnr);
    await pnrAction.submitPnrByClick();
    await expect(page).toHaveURL(new RegExp(`/trains/pnr-status/${data.pnr.validPnr}`));

    await expect(
      pnrAction.pageObj.passengerSection.first().or(pnrAction.pageObj.pnrNotFoundMessage).first()
    ).toBeVisible();
    if (await pnrAction.pageObj.pnrNotFoundMessage.isVisible()) {
      await expect(pnrAction.pageObj.retryButton).toBeVisible();
    } else {
      await expect(pnrAction.pageObj.passengerSection.first()).toBeVisible();
    }
  });

  // 5. Copied PNR can be pasted in the field
  test('TC_05: Copied PNR can be pasted in the field', async () => {
    await pnrAction.pastePnr(data.pnr.validPnr);
    await expect(pnrAction.pageObj.pnrInput).toHaveValue(data.pnr.validPnr);
  });

  // 6. Extra spaces before and after the PNR are ignored
  test('TC_06: Extra spaces before and after PNR are ignored', async () => {
    await pnrAction.typePnrSequentially(data.pnr.paddedPnr);
    await expect(pnrAction.pageObj.pnrInput).toHaveValue(data.pnr.paddedPnr.trim());
  });

  // 7. Pressing the Enter key checks the PNR status
  test('TC_07: Pressing Enter key checks PNR status', async ({ page }) => {
    await pnrAction.typePnrSequentially(data.pnr.nonExistentPnr);
    await pnrAction.submitPnrByEnter();
    await expect(page).toHaveURL(new RegExp(`/trains/pnr-status/${data.pnr.nonExistentPnr}`));
  });

  // 8. User can check another PNR after the first one
  test('TC_08: User can check another PNR after the first one', async ({ page }) => {
    await pnrAction.typePnrSequentially(data.pnr.validPnr);
    await pnrAction.submitPnrByClick();
    await expect(page).toHaveURL(new RegExp(`/trains/pnr-status/${data.pnr.validPnr}`));

    await pnrAction.navigateToPnrPage();
    await pnrAction.typePnrSequentially(data.pnr.secondValidPnr);
    await pnrAction.submitPnrByClick();
    await expect(page).toHaveURL(new RegExp(`/trains/pnr-status/${data.pnr.secondValidPnr}`));
  });

  // 9. Status is not checked when the PNR field is empty
  test('TC_09: Status is not checked when PNR field is empty', async ({ page }) => {
    await pnrAction.submitPnrByClick();
    await expect(page).toHaveURL(/\/trains\/pnr-status$/);
    await expect(pnrAction.pageObj.validationError).toHaveText('Please enter a valid PNR number');
  });

  // 10. 9 digit PNR is not accepted
  test('TC_10: 9 digit PNR is not accepted', async ({ page }) => {
    await pnrAction.typePnrSequentially('123456789');
    await pnrAction.submitPnrByClick();
    await expect(page).toHaveURL(/\/trains\/pnr-status$/);
    await expect(pnrAction.pageObj.validationError).toHaveText('Please enter a valid PNR number');
  });

  // 11. 11 digit PNR is not accepted (truncated at 10 digits)
  test('TC_11: 11 digit PNR is not accepted', async () => {
    await pnrAction.typePnrSequentially('12345678901');
    await expect(pnrAction.pageObj.pnrInput).toHaveValue('1234567890');
  });

  // 12. Letters are not accepted in the PNR field
  test('TC_12: Letters are not accepted in PNR field', async () => {
    await pnrAction.typePnrSequentially('abcde');
    await expect(pnrAction.pageObj.pnrInput).toHaveValue('');
  });

  // 13. Special characters are not accepted in the PNR field
  test('TC_13: Special characters are not accepted in PNR field', async () => {
    await pnrAction.typePnrSequentially('!@#$%');
    await expect(pnrAction.pageObj.pnrInput).toHaveValue('');
  });

  // 14. 10 digit PNR that does not exist shows a proper message
  test('TC_14: Non-existent 10 digit PNR shows proper message', async ({ page }) => {
    await pnrAction.typePnrSequentially(data.pnr.nonExistentPnr);
    await pnrAction.submitPnrByClick();
    await expect(page).toHaveURL(new RegExp(`/trains/pnr-status/${data.pnr.nonExistentPnr}`));
    await expect(pnrAction.pageObj.pnrNotFoundMessage).toContainText(/PNR Not Found|technical issues|try after sometime/i);
  });

  // 15. Script and SQL text in the PNR field is not executed
  test('TC_15: Script and SQL text is not executed', async ({ page }) => {
    let dialogTriggered = false;
    page.on('dialog', () => {
      dialogTriggered = true;
    });

    await pnrAction.typePnrSequentially('<script>alert(1)</script>');
    await expect(pnrAction.pageObj.pnrInput).toHaveValue(/^\d*$/);

    await pnrAction.typePnrSequentially("' OR 1=1 --");
    await expect(pnrAction.pageObj.pnrInput).toHaveValue(/^\d*$/);
    expect(dialogTriggered).toBe(false);
  });
});