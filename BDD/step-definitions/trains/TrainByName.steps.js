// BDD/stepDefinitions/TrainByName.steps.js
import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import {
  readJson,
  readExcel,
  readExcelCellsFromDataTable,
  readExcelRowsFromDataTable,
} from '../../../utils/testDataReader.js';

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

Given('I am on the ixigo Train by Name and Number page', async function () {
  await this.trainByNameAction.navigateToTrainByNamePage();
});

When('I open the ixigo Trains page and click the Train by Name and Number feature tile', async function () {
  await this.trainByNameAction.openTrainsAndClickNameNumberTile();
});

When('I search and open train row {int} from Excel sheet {string}', async function (rowNum, sheetName) {
  const row = readExcel('trainByNameTestData.xlsx', sheetName)[rowNum - 1];
  await this.trainByNameAction.searchAndOpenTrain(String(row.query), String(row.expectedPattern));
});

When('I type train query {string} from JSON on Train by Name and Number page', async function (jsonKey) {
  const query = readJson('trainByNameTestData.json')[jsonKey];
  await this.trainByNameAction.typeTrainQuery(query);
});

When('I search and open train using {string} from JSON', async function (jsonKey) {
  const query = readJson('trainByNameTestData.json')[jsonKey];
  await this.trainByNameAction.searchAndOpenTrain(query);
});

When('I compare train suggestions for {string} and {string} from JSON', async function (lowerKey, upperKey) {
  const data = readJson('trainByNameTestData.json');
  await this.trainByNameAction.typeTrainQuery(data[lowerKey]);
  const lowerFirstEl = this.trainByNameAction.getMatchingSuggestions(data.validTrainName).first();
  await expect(lowerFirstEl).toBeVisible();
  this.lowerSuggestion = await lowerFirstEl.innerText();

  await this.trainByNameAction.navigateToTrainByNamePage();
  await this.trainByNameAction.typeTrainQuery(data[upperKey]);
  const upperFirstEl = this.trainByNameAction.getMatchingSuggestions(data.validTrainName).first();
  await expect(upperFirstEl).toBeVisible();
  this.upperSuggestion = await upperFirstEl.innerText();
});

When('I press Enter with an empty Train by Name and Number field', async function () {
  await this.trainByNameAction.pressEnterOnSearch();
});

When('I enter invalid train query row {int} from Excel sheet {string} and press Enter', async function (rowNum, sheetName) {
  const row = readExcel('trainByNameTestData.xlsx', sheetName)[rowNum - 1];
  await this.trainByNameAction.typeTrainQuery(String(row.value));
  await this.trainByNameAction.pressEnterOnSearch();
});

Then('the Train by Name and Number search page should open', async function () {
  await expect(this.page).toHaveURL(/\/trains\/name-number/);
  await expect(this.trainByNameAction.pageObj.trainSearchInput).toBeVisible();
});

Then('the train route page should load matching row {int} from Excel sheet {string}', async function (rowNum, sheetName) {
  const row = readExcel('trainByNameTestData.xlsx', sheetName)[rowNum - 1];
  await expect(this.page).toHaveURL(/\/trains\/\d{5}/);
  await expect(this.trainByNameAction.pageObj.routeHeading).toContainText(new RegExp(String(row.expectedPattern), 'i'));
});

Then('train suggestions matching {string} from JSON should appear', async function (jsonKey) {
  const query = readJson('trainByNameTestData.json')[jsonKey];
  const matching = this.trainByNameAction.getMatchingSuggestions(query);
  await expect(matching.first()).toBeVisible();
  expect(await matching.count()).toBeGreaterThan(0);
});

Then('the train route schedule and station timings should be visible', async function () {
  await expect(this.trainByNameAction.pageObj.scheduleTable).toBeVisible();
  await expect(this.trainByNameAction.pageObj.scheduleRows.first()).toBeVisible();
  expect(await this.trainByNameAction.pageObj.scheduleRows.count()).toBeGreaterThan(2);
  await expect(this.trainByNameAction.pageObj.scheduleTable).toContainText(/\d{2}:\d{2}/);
});

Then('the train running days should be visible', async function () {
  await expect(this.trainByNameAction.pageObj.runsOnSection).toBeVisible();
  await expect(this.trainByNameAction.pageObj.runsOnSection).toContainText(/Runs on:/i);
  await expect(this.trainByNameAction.pageObj.runsOnSection).toContainText(/[SMTWTF]/);
});

Then('both case searches should return matching train suggestions', async function () {
  expect(this.lowerSuggestion.toLowerCase()).toBe(this.upperSuggestion.toLowerCase());
});

Then('the page should remain on the Train by Name and Number search page', async function () {
  await expect(this.page).toHaveURL(/\/trains\/name-number$/);
  await expect(this.trainByNameAction.pageObj.scheduleTable).toHaveCount(0);
});

Then('no matching suggestions should appear for row {int} of {string} and the page stays on Train by Name and Number', async function (rowNum, sheetName) {
  const row = readExcel('trainByNameTestData.xlsx', sheetName)[rowNum - 1];
  const matching = this.trainByNameAction.getMatchingSuggestions(escapeRegex(String(row.value)));
  await expect(matching).toHaveCount(0);
  await expect(this.page).toHaveURL(/\/trains\/name-number$/);
});

When('I search trains by name or number from Excel DataTable cells', async function (dataTable) {
  const entries = readExcelRowsFromDataTable(dataTable);
  this.trainByNameDataTableCount = 0;

  for (let i = 0; i < entries.length; i++) {
    if (i > 0) {
      await this.trainByNameAction.navigateToTrainByNamePage();
    }
    const { value, row } = entries[i];
    const query = (value || row.query || row.trainQuery).trim();
    const expectedPattern =
      row.expectedPattern && (row.query === query || row.trainQuery === query)
        ? row.expectedPattern
        : query;

    await this.trainByNameAction.searchAndOpenTrain(query, expectedPattern);
    await expect(this.page).toHaveURL(/\/trains\/\d{5}/);
    await expect(this.trainByNameAction.pageObj.routeHeading).toContainText(new RegExp(escapeRegex(expectedPattern), 'i'));
    this.trainByNameDataTableCount++;
  }
});

Then('all Excel DataTable train routes should load properly', async function () {
  expect(this.trainByNameDataTableCount).toBeGreaterThan(0);
  await expect(this.page).toHaveURL(/\/trains\/\d{5}/);
});

When('I enter invalid train queries from Excel DataTable cells', async function (dataTable) {
  const entries = readExcelCellsFromDataTable(dataTable);
  this.invalidTrainByNameDataTableCount = 0;

  for (let i = 0; i < entries.length; i++) {
    if (i > 0) {
      await this.trainByNameAction.navigateToTrainByNamePage();
    }
    const invalidQuery = entries[i].value.trim();
    await this.trainByNameAction.typeTrainQuery(invalidQuery);
    await this.trainByNameAction.pressEnterOnSearch();
    const matching = this.trainByNameAction.getMatchingSuggestions(escapeRegex(invalidQuery));
    await expect(matching).toHaveCount(0);
    await expect(this.page).toHaveURL(/\/trains\/name-number$/);
    this.invalidTrainByNameDataTableCount++;
  }
});

Then('no matching suggestions should appear for any Excel DataTable invalid query', async function () {
  expect(this.invalidTrainByNameDataTableCount).toBeGreaterThan(0);
  await expect(this.page).toHaveURL(/\/trains\/name-number$/);
});
