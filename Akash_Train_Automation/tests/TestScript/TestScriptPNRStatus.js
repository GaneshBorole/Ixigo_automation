// Playwright test suite for PNR Status Check (reads data paths from PNRStatus.feature)
const { test, expect } = require('@playwright/test');
const { PageActionPNRStatus } = require('../PageAction/PageActionPNRStatus');
const { readExcelData, readJsonData, getDataPathsFromFeature } = require('../Utils/dataReader');

// Get Excel and JSON paths from PNRStatus.feature so changing paths never requires editing JS code
const { excelPath, sheetName, jsonPath } = getDataPathsFromFeature('PNRStatus.feature');
const excelRows = readExcelData(excelPath, sheetName);
const jsonData = readJsonData(jsonPath);

test.describe('TC_PNRStatus_03 (REQ_Train_03) - PNR Status Check', () => {
  /** @type {PageActionPNRStatus} */
  let pnrActions;

  // Before each test case: create PageActionPNRStatus for the fresh browser tab
  test.beforeEach(async ({ page }) => {
    pnrActions = new PageActionPNRStatus(page);
  });

  test('TC_01: Validate that PNR Status page opens from the feature tile', async ({ page }) => {
    await pnrActions.openViaFeatureTile();
    await expect(page).toHaveURL(/\/trains\/pnr-status/i);
    await expect(pnrActions.pnrPage.pnrInput).toBeVisible();
  });

  test('TC_02: Validate that user can check the status with a valid PNR (Excel)', async ({ page }) => {
    const row = excelRows.find((r) => r.tcId === 'TC_02');
    await pnrActions.openPnrStatusPage();
    await pnrActions.checkPnrStatus(String(row.pnrNumber));
    await expect(page).toHaveURL(new RegExp(`/trains/pnr-status/${row.pnrNumber}`, 'i'));
    await pnrActions.verifyValidPnrStatusLoaded();
  });

  test('TC_03: Validate that train and journey details are shown for a valid PNR (Excel)', async () => {
    const row = excelRows.find((r) => r.tcId === 'TC_03');
    await pnrActions.openPnrStatusPage();
    await pnrActions.checkPnrStatus(String(row.pnrNumber));
    await pnrActions.verifyTrainAndJourneyDetails();
  });

  test('TC_04: Validate that passenger wise booking status is shown (Excel)', async () => {
    const row = excelRows.find((r) => r.tcId === 'TC_04');
    await pnrActions.openPnrStatusPage();
    await pnrActions.checkPnrStatus(String(row.pnrNumber));
    await pnrActions.verifyPassengerBookingStatus();
  });

  test('TC_05: Validate that a copied PNR can be pasted in the field (JSON)', async () => {
    await pnrActions.openPnrStatusPage();
    const pastedValue = await pnrActions.pastePnrIntoField(jsonData.pastePnr.pnrNumber);
    expect(pastedValue).toBe(jsonData.pastePnr.pnrNumber);
  });

  test('TC_06: Validate that extra spaces before and after the PNR are ignored (JSON)', async () => {
    await pnrActions.openPnrStatusPage();
    const actualValue = await pnrActions.enterPnrText(jsonData.pnrWithSpaces.rawInput);
    expect(actualValue).toBe(jsonData.pnrWithSpaces.expectedCleanPnr);
  });

  test('TC_07: Validate that pressing the Enter key checks the PNR status (JSON)', async ({ page }) => {
    await pnrActions.openPnrStatusPage();
    await pnrActions.checkPnrStatus(jsonData.enterKeyPnr.pnrNumber, true);
    await expect(page).toHaveURL(new RegExp(`/trains/pnr-status/${jsonData.enterKeyPnr.pnrNumber}`, 'i'));
  });

  test('TC_08: Validate that user can check another PNR after the first one (JSON)', async ({ page }) => {
    const { firstPnr, secondPnr } = jsonData.multiplePnrs;
    await pnrActions.openPnrStatusPage();
    await pnrActions.checkPnrStatus(firstPnr);
    await expect(page).toHaveURL(new RegExp(`/trains/pnr-status/${firstPnr}`, 'i'));

    await pnrActions.openPnrStatusPage();
    await pnrActions.checkPnrStatus(secondPnr);
    await expect(page).toHaveURL(new RegExp(`/trains/pnr-status/${secondPnr}`, 'i'));
  });

  test('TC_09: Validate that status is not checked when the PNR field is empty (JSON)', async () => {
    await pnrActions.openPnrStatusPage();
    await pnrActions.submitEmptyPnrAndVerifyBlocked();
  });
});
