// Step Definitions for TrainDate.feature (connects English Gherkin steps to PageActionTrainDate methods)
import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { readExcelData, readExcelCell, readJsonData } from '../../../utils/testDataReader.js';

// 1. TC_01: Default date matches Excel
Given('user opens ixigo Trains page to check default date', async function () {
  await this.trainDateActions.openTrainsPageReady();
});

When('user reads the default date in the date box', async function () {
  this.actualDateText = await this.trainDateActions.getDisplayedDate();
});

Then(
  'default date should match {string} in Excel file {string} sheet {string}',
  async function (tcId, file, sheet) {
    const row = readExcelData(file, sheet).find((r) => r.tcId === tcId);
    const expected = this.trainDateActions.getFormattedDate(row.daysAhead).uiText;
    expect(this.actualDateText).toBe(expected);
  }
);

// 2. TC_02: Tomorrow button sets tomorrow date (Excel)
Given('user opens ixigo Trains page to check Tomorrow button', async function () {
  await this.trainDateActions.openTrainsPageReady();
});

When('user clicks the Tomorrow button', async function () {
  await this.trainDateActions.selectQuickOption('tomorrow');
});

Then(
  'selected date should match {string} in Excel file {string} sheet {string}',
  async function (tcId, file, sheet) {
    const row = readExcelData(file, sheet).find((r) => r.tcId === tcId);
    const expected = this.trainDateActions.getFormattedDate(row.daysAhead).uiText;
    expect(await this.trainDateActions.getDisplayedDate()).toBe(expected);
  }
);

// 3. TC_03: Day After button sets two days from today (Excel)
Given('user opens ixigo Trains page to check Day After button', async function () {
  await this.trainDateActions.openTrainsPageReady();
});

When('user clicks the Day After button', async function () {
  await this.trainDateActions.selectQuickOption('dayAfter');
});

Then(
  'date for Day After should match {string} in Excel file {string} sheet {string}',
  async function (tcId, file, sheet) {
    const row = readExcelData(file, sheet).find((r) => r.tcId === tcId);
    const expected = this.trainDateActions.getFormattedDate(row.daysAhead).uiText;
    expect(await this.trainDateActions.getDisplayedDate()).toBe(expected);
  }
);

// 4. TC_04: Pick a future date from calendar (Excel)
Given('user opens ixigo Trains page to pick a calendar date', async function () {
  await this.trainDateActions.openTrainsPageReady();
});

When(
  'user picks a date for {string} from Excel file {string} sheet {string}',
  async function (tcId, file, sheet) {
    const row = readExcelData(file, sheet).find((r) => r.tcId === tcId);
    this.pickedDate = await this.trainDateActions.selectCalendarDateDaysAhead(row.daysAhead);
  }
);

Then('chosen date should appear in the date box', async function () {
  expect(await this.trainDateActions.getDisplayedDate()).toBe(this.pickedDate.uiText);
});

// 5. TC_05: Selected date appears in search results URL (JSON)
Given('user opens ixigo Trains page to search with a date', async function () {
  await this.trainDateActions.openTrainsPageReady();
});

When('user picks a date and searches trains from JSON file {string}', async function (file) {
  const cfg = readJsonData(file).searchWithDate;
  this.pickedDate = await this.trainDateActions.selectCalendarDateDaysAhead(cfg.daysAhead);
  await this.trainDateActions.trainActions.searchTrains(
    cfg.fromQuery,
    new RegExp(cfg.fromMatch, 'i'),
    cfg.toQuery,
    new RegExp(cfg.toMatch, 'i')
  );
});

Then('results page link should show the chosen date', async function () {
  await expect(this.page).toHaveURL(new RegExp(this.pickedDate.urlDate), { timeout: 20000 });
});

// 6. TC_06: Calendar opens on clicking date box
Given('user opens ixigo Trains page to open calendar', async function () {
  await this.trainDateActions.openTrainsPageReady();
});

When('user clicks the date box', async function () {
  await this.trainDateActions.openCalendarPopup();
});

Then('the train date calendar should open', async function () {
  await expect(this.trainDateActions.datePage.calendarPopup).toBeVisible();
});

// 7. TC_07: Today date can be selected (Excel)
Given('user opens ixigo Trains page to pick today date', async function () {
  await this.trainDateActions.openTrainsPageReady();
});

When(
  'user changes from Day After to today date for {string} in Excel file {string} sheet {string}',
  async function (tcId, file, sheet) {
    const row = readExcelData(file, sheet).find((r) => r.tcId === tcId);
    await this.trainDateActions.selectQuickOption('dayAfter');
    this.pickedDate = await this.trainDateActions.selectCalendarDateDaysAhead(row.daysAhead);
  }
);

Then('today date should appear in the date box', async function () {
  expect(await this.trainDateActions.getDisplayedDate()).toBe(this.pickedDate.uiText);
});

// 8. TC_08: Change quick button to calendar date (JSON)
Given('user opens ixigo Trains page to change quick date to calendar date', async function () {
  await this.trainDateActions.openTrainsPageReady();
});

When('user clicks a quick button and then picks a calendar date from JSON file {string}', async function (file) {
  const cfg = readJsonData(file).quickToCalendar;
  await this.trainDateActions.selectQuickOption(cfg.quickOption);
  this.quickOptionDate = await this.trainDateActions.getDisplayedDate();
  this.pickedDate = await this.trainDateActions.selectCalendarDateDaysAhead(cfg.calendarDaysAhead);
});

Then('date box should update to the new calendar date', async function () {
  const updated = await this.trainDateActions.getDisplayedDate();
  expect(updated).toBe(this.pickedDate.uiText);
  expect(updated).not.toBe(this.quickOptionDate);
});

// 9. TC_09: Tomorrow button shows Tatkal Open text (JSON)
Given('user opens ixigo Trains page to check Tatkal text', async function () {
  await this.trainDateActions.openTrainsPageReady();
});

When('user looks at the Tomorrow button', async function () {
  await this.trainDateActions.datePage.tomorrowOption.waitFor({ state: 'visible', timeout: 10000 });
});

Then('Tomorrow button should show text from JSON file {string}', async function (file) {
  const expectedLabel = readJsonData(file).tatkalLabel.expectedLabel;
  await expect(this.trainDateActions.datePage.tomorrowOption).toContainText(expectedLabel);
});

// 10. TC_10: Dynamic Excel DataTable using file name, sheet name, and cell reference (e.g. A2, A4)
Given('user opens ixigo Trains page to check dynamic Excel cells', async function () {
  await this.trainDateActions.openTrainsPageReady();
});

When('user picks departure dates from Excel DataTable:', async function (dataTable) {
  this.dynamicDateResults = [];
  for (const row of dataTable.hashes()) {
    const daysAhead = Number(readExcelCell(row.file, row.sheet, row.cell));
    const picked = await this.trainDateActions.selectCalendarDateDaysAhead(daysAhead);
    const displayed = await this.trainDateActions.getDisplayedDate();
    this.dynamicDateResults.push({ ...row, expected: picked.uiText, actual: displayed });
  }
});

Then('every selected date should match its Excel cell value', async function () {
  expect(this.dynamicDateResults.length).toBeGreaterThan(0);
  for (const item of this.dynamicDateResults) {
    expect(item.actual).toBe(item.expected);
  }
});

// 11. TC_11: Dynamic station search using DataTable with second Excel file, sheet, and cells (A2, A4)
Given('user opens ixigo Trains page to search with dynamic station cells', async function () {
  await this.trainDateActions.openTrainsPageReady();
});

When('user searches trains using station cells from Excel DataTable:', async function (dataTable) {
  const rows = dataTable.hashes();
  expect(rows.length).toBeGreaterThanOrEqual(2);
  const fromStation = String(readExcelCell(rows[0].file, rows[0].sheet, rows[0].cell));
  const toStation = String(readExcelCell(rows[1].file, rows[1].sheet, rows[1].cell));
  await this.trainDateActions.trainActions.searchTrains(
    fromStation,
    new RegExp(fromStation, 'i'),
    toStation,
    new RegExp(toStation, 'i')
  );
});

Then('train results page should open for the dynamic route', async function () {
  await expect(this.page).not.toHaveURL('https://www.ixigo.com/trains', { timeout: 15000 });
  await expect(this.page).toHaveURL(/ixigo\.com\/trains/i);
});
