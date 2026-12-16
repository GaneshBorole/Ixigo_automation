// BDD/stepDefinitions/RunStatus.steps.js
import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import {
  readJson,
  readExcel,
  readExcelCellsFromDataTable,
} from '../../../utils/testDataReader.js';

Given('I am on the ixigo Running Status page', async function () {
  await this.runAction.navigateToRunStatusPage();
});

When('I open the ixigo Trains page and click the Running Status feature tile', async function () {
  await this.runAction.openTrainsAndClickRunStatusTile();
});

When('I search and open live status using {string} from JSON', async function (key) {
  const query = readJson('runStatusTestData.json').runStatus[key];
  await this.runAction.searchAndSelectTrain(query);
});

When('I select the {string} start date pill', async function (label) {
  await this.runAction.selectStartDate(label);
});

When('I click the Refresh status button', async function () {
  this.runErrors = [];
  this.page.on('pageerror', (err) => {
    if (!/access control checks/i.test(err.message)) {
      this.runErrors.push(err.message);
    }
  });
  await this.runAction.clickElement(this.runAction.pageObj.refreshButton);
});

When('I click Check Live Status with an empty train field', async function () {
  await this.runAction.clickElement(this.runAction.pageObj.checkLiveStatusButton);
});

When('I enter invalid train row {int} from Excel sheet {string} and click Check Live Status', async function (rowNum, sheet) {
  const value = String(readExcel('runStatusTestData.xlsx', sheet)[rowNum - 1].value);
  await this.runAction.typeText(this.runAction.pageObj.trainInput, value);
  await this.runAction.clickElement(this.runAction.pageObj.checkLiveStatusButton);
});

When('I check non-existent train {string} from JSON', async function (key) {
  const trainNo = readJson('runStatusTestData.json').runStatus[key];
  await this.runAction.openUrl(`/trains/${trainNo}/running-status`);
});

Then('the Running Status page should open', async function () {
  await expect(this.page).toHaveURL(/\/trains\/train-running-status/);
  await expect(this.page.locator('input[data-testid="autocompleter-input"]')).toBeVisible();
});

Then('the live running status page should load for {string}', async function (key) {
  const trainNo = readJson('runStatusTestData.json').runStatus[key];
  await expect(this.page).toHaveURL(new RegExp(`/trains/${trainNo}/running-status`));
  await expect(this.page.locator('div.overall-delay')).toBeVisible();
});

Then('a valid 5 digit train running status page should load', async function () {
  await expect(this.page).toHaveURL(/\/trains\/\d{5}\/running-status/);
  await expect(this.page.locator('div.overall-delay')).toBeVisible();
});

Then('delay banner and last updated time should be visible', async function () {
  await expect(this.page.locator('div.overall-delay')).toBeVisible();
  await expect(this.page.locator('div.sync-text-cntr > div.sync-text')).toContainText(/Updated/i);
});

Then('the {string} start date pill should be selected', async function (label) {
  await expect(this.page.locator('div.date-list-cntr div.date-item.selected')).toContainText(label);
});

Then('all route stations with timings should be listed', async function () {
  const rows = this.page.locator('table.status-list-cntr tbody.running-status-rows tr.status-row');
  await expect(rows.first()).toBeVisible();
  expect(await rows.count()).toBeGreaterThan(2);
});

Then('the refresh action should work without page errors', async function () {
  const popupOrSync = this.runAction.pageObj.appDownloadPopup
    .or(this.runAction.pageObj.lastUpdatedText)
    .first();
  await expect(popupOrSync).toBeVisible();
  expect(this.runErrors).toEqual([]);
});

Then('the page should remain on the Running Status search page', async function () {
  await expect(this.page).toHaveURL(/\/trains\/train-running-status$/);
});

Then('it should redirect back to the Running Status search page', async function () {
  await expect(this.page).toHaveURL(/\/trains\/train-running-status/);
});

Then('the status should load with only valid running days shown', async function () {
  await expect(this.page.locator('div.overall-delay')).toBeVisible();
  expect(await this.page.locator('div.date-list-cntr div.date-item').count()).toBeLessThanOrEqual(4);
});

Then('no far future start date option should be available', async function () {
  const items = this.page.locator('div.date-list-cntr div.date-item');
  await expect(items.filter({ hasText: /2027|Next Month/i })).toHaveCount(0);
  expect(await items.count()).toBeLessThanOrEqual(4);
});

When('I check live status from Excel DataTable cells', async function (dataTable) {
  const entries = readExcelCellsFromDataTable(dataTable);
  this.runDataTableCount = 0;

  for (let i = 0; i < entries.length; i++) {
    if (i > 0) {
      await this.runAction.navigateToRunStatusPage();
    }
    const query = entries[i].value.trim();
    await this.runAction.searchAndSelectTrain(query);
    await expect(this.page).toHaveURL(/\/trains\/\d{5}\/running-status/);
    await expect(this.page.locator('div.overall-delay')).toBeVisible();
    this.runDataTableCount++;
  }
});

Then('live running status should load for all Excel DataTable cells', async function () {
  expect(this.runDataTableCount).toBeGreaterThan(0);
  await expect(this.page.locator('div.overall-delay')).toBeVisible();
});

When('I validate invalid train inputs from Excel DataTable cells', async function (dataTable) {
  const entries = readExcelCellsFromDataTable(dataTable);
  this.invalidRunDataTableCount = 0;

  for (let i = 0; i < entries.length; i++) {
    if (i > 0) {
      await this.runAction.navigateToRunStatusPage();
    }
    await this.runAction.typeText(this.runAction.pageObj.trainInput, entries[i].value);
    await this.runAction.clickElement(this.runAction.pageObj.checkLiveStatusButton);
    await expect(this.page).toHaveURL(/\/trains\/train-running-status$/);
    this.invalidRunDataTableCount++;
  }
});

Then('all Excel DataTable invalid train checks should remain on search page', async function () {
  expect(this.invalidRunDataTableCount).toBeGreaterThan(0);
  await expect(this.page).toHaveURL(/\/trains\/train-running-status$/);
});