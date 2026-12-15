// BDD/stepDefinitions/PnrStatus.steps.js
const { Given, When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');
const { readJson, readExcel } = require('./dataReader');

Given('I am on the ixigo PNR Status page', async function () {
  await this.pnrAction.navigateToPnrPage();
});

When('I open the ixigo Trains page and click the PNR Status feature tile', async function () {
  await this.pnrAction.openTrainsAndClickPnrTile();
});

When('I check PNR status using {string} from JSON', async function (key) {
  const pnr = readJson('pnrStatusTestData.json').pnr[key];
  await this.pnrAction.typePnrSequentially(pnr);
  await this.pnrAction.submitPnrByClick();
});

When('I paste {string} from JSON into the PNR field', async function (key) {
  const pnr = readJson('pnrStatusTestData.json').pnr[key];
  await this.pnrAction.pastePnr(pnr);
});

When('I type {string} from JSON into the PNR field', async function (key) {
  const text = readJson('pnrStatusTestData.json').pnr[key];
  await this.pnrAction.typePnrSequentially(text);
});

When('I enter {string} from JSON and press Enter', async function (key) {
  const pnr = readJson('pnrStatusTestData.json').pnr[key];
  await this.pnrAction.typePnrSequentially(pnr);
  await this.pnrAction.submitPnrByEnter();
});

When('I go back and check {string} from JSON', async function (key) {
  const pnr = readJson('pnrStatusTestData.json').pnr[key];
  await this.pnrAction.navigateToPnrPage();
  await this.pnrAction.typePnrSequentially(pnr);
  await this.pnrAction.submitPnrByClick();
});

When('I click Check PNR Status with an empty field', async function () {
  await this.pnrAction.submitPnrByClick();
});

When('I submit invalid PNR row {int} from Excel sheet {string}', async function (rowNum, sheet) {
  const value = String(readExcel('pnrStatusTestData.xlsx', sheet)[rowNum - 1].value);
  await this.pnrAction.typePnrSequentially(value);
  await this.pnrAction.submitPnrByClick();
});

When('I type invalid input row {int} from Excel sheet {string} into the PNR field', async function (rowNum, sheet) {
  const value = String(readExcel('pnrStatusTestData.xlsx', sheet)[rowNum - 1].value);
  await this.pnrAction.typePnrSequentially(value);
});

When('I test script and SQL payloads from Excel sheet {string}', async function (sheet) {
  const rows = readExcel('pnrStatusTestData.xlsx', sheet).slice(4, 6);
  this.dialogTriggered = false;
  this.page.on('dialog', () => {
    this.dialogTriggered = true;
  });

  for (const row of rows) {
    await this.pnrAction.typePnrSequentially(String(row.value));
    await expect(this.pnrAction.pageObj.pnrInput).toHaveValue(/^\d*$/);
  }
});

Then('the PNR Status page should open', async function () {
  await expect(this.page).toHaveURL(/\/trains\/pnr-status/);
  await expect(this.page.locator('#desktop-pnr-input')).toBeVisible();
});

Then('PNR status details should load for {string}', async function (key) {
  const pnr = readJson('pnrStatusTestData.json').pnr[key];
  await expect(this.page).toHaveURL(new RegExp(`/trains/pnr-status/${pnr}`));
  const notFound = this.pnrAction.pageObj.pnrNotFoundMessage;
  const retryBtn = this.pnrAction.pageObj.retryButton;
  await expect(this.pnrAction.pageObj.journeyHeader.or(notFound).first()).toBeVisible();
  if (await notFound.isVisible()) {
    await expect(retryBtn).toBeVisible();
  }
});

Then('train and journey details should be visible on the PNR page', async function () {
  const notFound = this.pnrAction.pageObj.pnrNotFoundMessage;
  const header = this.pnrAction.pageObj.journeyHeader;
  await expect(header.or(notFound).first()).toBeVisible();
  if (await notFound.isVisible()) {
    await expect(this.pnrAction.pageObj.retryButton).toBeVisible();
  } else {
    await expect(header).toBeVisible();
  }
});

Then('passenger booking status should be visible on the PNR page', async function () {
  const notFound = this.pnrAction.pageObj.pnrNotFoundMessage;
  const passenger = this.pnrAction.pageObj.passengerSection.first();
  await expect(passenger.or(notFound).first()).toBeVisible();
  if (await notFound.isVisible()) {
    await expect(this.pnrAction.pageObj.retryButton).toBeVisible();
  } else {
    await expect(passenger).toBeVisible();
  }
});

Then('the PNR field should contain {string} from JSON', async function (key) {
  const pnr = readJson('pnrStatusTestData.json').pnr[key];
  await expect(this.page.locator('#desktop-pnr-input')).toHaveValue(pnr);
});

Then('the PNR field should trim spaces and hold {string}', async function (key) {
  const pnr = readJson('pnrStatusTestData.json').pnr[key];
  await expect(this.page.locator('#desktop-pnr-input')).toHaveValue(pnr);
});

Then('PNR results URL should open for {string}', async function (key) {
  const pnr = readJson('pnrStatusTestData.json').pnr[key];
  await expect(this.page).toHaveURL(new RegExp(`/trains/pnr-status/${pnr}`));
});

Then('the PNR validation error {string} should appear', async function (msg) {
  await expect(this.page.locator('form p.body-xs.text-critical')).toHaveText(msg);
});

Then('the PNR field should allow only 10 digits', async function () {
  const val = await this.page.locator('#desktop-pnr-input').inputValue();
  expect(val.length).toBe(10);
});

Then('the PNR field should stay empty', async function () {
  await expect(this.page.locator('#desktop-pnr-input')).toHaveValue('');
});

Then('the PNR not found message should be displayed', async function () {
  await expect(this.page).toHaveURL(/\/trains\/pnr-status\/\d{10}/, { timeout: 10_000 });
  await expect(this.pnrAction.pageObj.pnrNotFoundMessage).toContainText(/PNR Not Found|technical issues|try after sometime/i, { timeout: 15_000 });
});

Then('no script alert should trigger and only digits remain', async function () {
  expect(this.dialogTriggered).toBe(false);
  await expect(this.page.locator('#desktop-pnr-input')).toHaveValue(/^\d*$/);
});