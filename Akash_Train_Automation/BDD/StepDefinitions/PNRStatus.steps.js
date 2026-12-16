// Step Definitions for PNRStatus.feature (connects English Gherkin steps to PageActionPNRStatus methods)
const { Given, When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');
const { readExcelData, readJsonData } = require('../../tests/Utils/dataReader');

// 1. TC_01: Open PNR Status page from home page
Given('user is on ixigo Trains page to open PNR Status', async function () {
  await this.trainActions.openTrainSearchPage();
});

When('user clicks the PNR Status button', async function () {
  await this.pnrActions.base.clickAndWaitForUrl(
    this.pnrActions.pnrPage.pnrStatusTile,
    /\/trains\/pnr-status/i
  );
});

Then('PNR Status page should open', async function () {
  await expect(this.page).toHaveURL(/\/trains\/pnr-status/i, { timeout: 20000 });
  await expect(this.pnrActions.pnrPage.pnrInput).toBeVisible();
});

// 2. TC_02: Check status with valid PNR (Excel)
Given('user opens the PNR Status page to check valid PNR', async function () {
  await this.pnrActions.openPnrStatusPage();
});

When(
  'user enters PNR for {string} from Excel file {string} sheet {string}',
  async function (tcId, file, sheet) {
    const rows = readExcelData(file, sheet);
    const row = rows.find((r) => r.tcId === tcId);
    expect(row).toBeDefined();
    this.checkedPnr = String(row.pnrNumber);
    await this.pnrActions.checkPnrStatus(this.checkedPnr);
  }
);

Then('PNR details page should open with no PNR Not Found error', async function () {
  await expect(this.page).toHaveURL(new RegExp(`/trains/pnr-status/${this.checkedPnr}`, 'i'));
  await this.pnrActions.verifyValidPnrStatusLoaded();
});

// 3. TC_03: Train and travel details shown for valid PNR (Excel)
Given('user opens the PNR Status page to see train details', async function () {
  await this.pnrActions.openPnrStatusPage();
});

When(
  'user searches PNR for {string} from Excel file {string} sheet {string}',
  async function (tcId, file, sheet) {
    const rows = readExcelData(file, sheet);
    const row = rows.find((r) => r.tcId === tcId);
    expect(row).toBeDefined();
    await this.pnrActions.checkPnrStatus(String(row.pnrNumber));
  }
);

Then('train number and travel details should be visible', async function () {
  await this.pnrActions.verifyTrainAndJourneyDetails();
});

// 4. TC_04: Passenger seat status shown for valid PNR (Excel)
Given('user opens the PNR Status page to see passenger seats', async function () {
  await this.pnrActions.openPnrStatusPage();
});

When(
  'user checks PNR for {string} from Excel file {string} sheet {string}',
  async function (tcId, file, sheet) {
    const rows = readExcelData(file, sheet);
    const row = rows.find((r) => r.tcId === tcId);
    expect(row).toBeDefined();
    await this.pnrActions.checkPnrStatus(String(row.pnrNumber));
  }
);

Then('passenger seat status should be visible', async function () {
  await this.pnrActions.verifyPassengerBookingStatus();
});

// 5. TC_05: Paste copied PNR into PNR box (JSON)
Given('user opens the PNR Status page to paste a PNR', async function () {
  await this.pnrActions.openPnrStatusPage();
});

When('user pastes PNR from JSON file {string}', async function (file) {
  this.pnrJsonConfig = readJsonData(file);
  this.pnrFieldValue = await this.pnrActions.pastePnrIntoField(this.pnrJsonConfig.pastePnr.pnrNumber);
});

Then('PNR box should show the pasted PNR', async function () {
  expect(this.pnrFieldValue).toBe(this.pnrJsonConfig.pastePnr.pnrNumber);
});

// 6. TC_06: Remove extra spaces from PNR (JSON)
Given('user opens the PNR Status page to remove extra spaces', async function () {
  await this.pnrActions.openPnrStatusPage();
});

When('user types PNR with extra spaces from JSON file {string}', async function (file) {
  this.pnrJsonConfig = readJsonData(file);
  this.pnrFieldValue = await this.pnrActions.enterPnrText(this.pnrJsonConfig.pnrWithSpaces.rawInput);
});

Then('extra spaces should be removed from PNR box', async function () {
  expect(this.pnrFieldValue).toBe(this.pnrJsonConfig.pnrWithSpaces.expectedCleanPnr);
});

// 7. TC_07: Check PNR status with Enter key (JSON)
Given('user opens the PNR Status page to press Enter key', async function () {
  await this.pnrActions.openPnrStatusPage();
});

When('user types PNR from JSON file {string} and presses Enter', async function (file) {
  this.pnrJsonConfig = readJsonData(file);
  await this.pnrActions.checkPnrStatus(this.pnrJsonConfig.enterKeyPnr.pnrNumber, true);
});

Then('PNR result page should open', async function () {
  await expect(this.page).toHaveURL(
    new RegExp(`/trains/pnr-status/${this.pnrJsonConfig.enterKeyPnr.pnrNumber}`, 'i')
  );
});

// 8. TC_08: Check two PNRs one by one (JSON)
Given('user opens the PNR Status page to check two PNRs', async function () {
  await this.pnrActions.openPnrStatusPage();
});

When('user checks first PNR and then second PNR from JSON file {string}', async function (file) {
  this.pnrJsonConfig = readJsonData(file);
  const { firstPnr, secondPnr } = this.pnrJsonConfig.multiplePnrs;
  await this.pnrActions.checkPnrStatus(firstPnr);
  await expect(this.page).toHaveURL(new RegExp(`/trains/pnr-status/${firstPnr}`, 'i'));
  await this.pnrActions.openPnrStatusPage();
  await this.pnrActions.checkPnrStatus(secondPnr);
});

Then('second PNR result page should open', async function () {
  await expect(this.page).toHaveURL(
    new RegExp(`/trains/pnr-status/${this.pnrJsonConfig.multiplePnrs.secondPnr}`, 'i')
  );
});

// 9. TC_09: Show error when PNR box is empty (JSON)
Given('user opens the PNR Status page with empty PNR box', async function () {
  await this.pnrActions.openPnrStatusPage();
});

When('user clicks Check PNR Status with no PNR', async function () {
  await this.pnrActions.submitEmptyPnrAndVerifyBlocked();
});

Then('error message from JSON file {string} should appear and stay on page', async function (file) {
  const config = readJsonData(file);
  await expect(this.pnrActions.pnrPage.emptyPnrError).toContainText(config.emptyPnr.expectedError);
  await expect(this.page).toHaveURL('https://www.ixigo.com/trains/pnr-status');
});
