// BDD/stepDefinitions/TrainDate.steps.js
import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import {
  readJson,
  readExcel,
  readExcelCellsFromDataTable,
  readExcelRowsFromDataTable,
} from '../../../utils/testDataReader.js';

// ---------- Date Formatting Helpers ----------
const DAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_LONG = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function getOffsetDate(days) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + days);
  return d;
}

function formatFieldDate(d) {
  return `${DAYS_SHORT[d.getDay()]}, ${String(d.getDate()).padStart(2, '0')} ${MONTHS_SHORT[d.getMonth()]}`;
}

function formatCalendarAriaLabel(d) {
  return `${MONTHS_LONG[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
}

function formatUrlDate(d) {
  return `${String(d.getDate()).padStart(2, '0')}-${String(d.getMonth() + 1).padStart(2, '0')}-${d.getFullYear()}`;
}

function formatShortDayMonth(d) {
  return `${String(d.getDate()).padStart(2, '0')} ${MONTHS_SHORT[d.getMonth()]}`;
}

// ---------- Direct Playwright Action Helpers ----------
async function clickQuickOption(page, optionName) {
  const testId = optionName === 'Tomorrow' ? 'tomorrow' : 'day-after-tomorrow';
  const locator = page.getByTestId(testId);
  await expect(async () => {
    await locator.click();
    await expect(locator).toHaveClass(/border-selection-outline/, { timeout: 2000 });
  }).toPass({ intervals: [300, 500, 1000], timeout: 10_000 });
}

async function openCalendar(page) {
  const dateValue = page.locator('[data-testid="calendar"] > span');
  const calendarPopup = page.locator('.react-calendar');
  await expect(async () => {
    if (!(await calendarPopup.isVisible())) {
      await dateValue.click();
      await expect(calendarPopup).toBeVisible({ timeout: 2000 });
    }
  }).toPass({ intervals: [300, 500, 1000], timeout: 10_000 });
}

async function pickDateFromCalendar(page, daysOffset) {
  await openCalendar(page);
  const ariaLabel = formatCalendarAriaLabel(getOffsetDate(daysOffset));
  const tile = page
    .locator('.react-calendar button.react-calendar__tile:visible')
    .filter({ has: page.locator(`abbr[aria-label="${ariaLabel}"]`) });
  const nextBtn = page.locator('.react-calendar__navigation__next-button');

  for (let i = 0; i < 6; i++) {
    if ((await tile.count()) > 0) break;
    if (await nextBtn.isDisabled()) break;
    await nextBtn.click();
  }

  await tile.first().waitFor({ state: 'visible' });
  await tile.first().click();
}

// ---------- BDD Steps ----------
Given('I open the ixigo Trains page', async function () {
  await this.trainAction.navigateToTrains();
});

Given('the calendar is closed', async function () {
  await expect(this.page.locator('.react-calendar')).toBeHidden();
});

When('I click the {string} button', async function (option) {
  await clickQuickOption(this.page, option);
});

When('I pick the {string} date from JSON in the calendar', async function (jsonKey) {
  const data = readJson('trainTestData.json');
  const days = data.calendarOffsets[jsonKey];
  await pickDateFromCalendar(this.page, days);
});

When('I search for trains using row {int} from Excel sheet {string}', async function (rowNumber, sheetName) {
  const rows = readExcel('trainTestData.xlsx', sheetName);
  const row = rows[rowNumber - 1];

  await this.trainAction.fillOriginAndDestination(row.origin, row.destination);

  await clickQuickOption(this.page, row.quickOption);
  await this.trainAction.clickSearch();
});

When('I click on the departure date field', async function () {
  await openCalendar(this.page);
});

When('I go to the last available booking month in the calendar', async function () {
  await openCalendar(this.page);
  const nextBtn = this.page.locator('.react-calendar__navigation__next-button');
  for (let i = 0; i < 6; i++) {
    if (await nextBtn.isDisabled()) break;
    await nextBtn.click();
  }
});

When('I try typing the invalid date from row {int} of Excel sheet {string}', async function (rowNumber, sheetName) {
  const rows = readExcel('trainTestData.xlsx', sheetName);
  const invalidDate = String(rows[rowNumber - 1].invalidDate);
  const dateValue = this.page.locator('[data-testid="calendar"] > span');

  this.initialDateText = (await dateValue.innerText()).trim();
  await dateValue.click();
  await this.page.keyboard.type(invalidDate);
});

When('I click Tomorrow and Day After back and forth using {string} from JSON', async function (jsonKey) {
  const count = readJson('trainTestData.json')[jsonKey];
  this.pageErrors = [];
  this.page.on('pageerror', (err) => {
    if (!/access control checks/i.test(err.message)) {
      this.pageErrors.push(err.message);
    }
  });

  for (let i = 0; i < count; i++) {
    await clickQuickOption(this.page, 'Tomorrow');
    await clickQuickOption(this.page, 'Day After');
  }
  await clickQuickOption(this.page, 'Tomorrow');
});

Then('I should see a valid upcoming departure date selected by default', async function () {
  const allowedDefaults = [
    formatFieldDate(getOffsetDate(0)),
    formatFieldDate(getOffsetDate(1)),
    formatFieldDate(getOffsetDate(2)),
  ];
  const dateValue = this.page.locator('[data-testid="calendar"] > span');
  await expect(dateValue).toHaveText(/^(Sun|Mon|Tue|Wed|Thu|Fri|Sat), \d{2} [A-Z][a-z]{2}$/);
  const actual = (await dateValue.innerText()).trim();
  expect(allowedDefaults).toContain(actual);
});

Then('the departure date should update to {int} days from today', async function (days) {
  await expect(this.page.locator('[data-testid="calendar"] > span')).toHaveText(formatFieldDate(getOffsetDate(days)));
});

Then('the departure date should match the {string} offset from JSON', async function (jsonKey) {
  const days = readJson('trainTestData.json').calendarOffsets[jsonKey];
  await expect(this.page.locator('[data-testid="calendar"] > span')).toHaveText(formatFieldDate(getOffsetDate(days)));
});

Then('the calendar should close', async function () {
  await expect(this.page.locator('.react-calendar')).toBeHidden();
});

Then('the calendar should open', async function () {
  await expect(this.page.locator('.react-calendar')).toBeVisible();
});

Then('the search results should match row {int} from Excel sheet {string}', async function (rowNumber, sheetName) {
  const row = readExcel('trainTestData.xlsx', sheetName)[rowNumber - 1];
  const targetDate = getOffsetDate(Number(row.offsetDays));
  const urlDate = formatUrlDate(targetDate);

  await expect(this.page).toHaveURL(new RegExp(`/trains/search-pwa/from/${row.origin}/to/${row.destination}/${urlDate}`));
  await expect(this.page).toHaveTitle(new RegExp(formatShortDayMonth(targetDate)));
});

Then('the {string} button should show the tatkal badge from JSON', async function (option) {
  const expectedBadge = readJson('trainTestData.json').labels.tatkal;
  const testId = option === 'Tomorrow' ? 'tomorrow' : 'day-after-tomorrow';
  await expect(this.page.getByTestId(testId)).toContainText(expectedBadge);
});

Then('past dates should be disabled so I cannot select them', async function () {
  await expect(this.page.locator('.react-calendar__navigation__prev-button')).toBeDisabled();
  const today = getOffsetDate(0);
  const yesterday = getOffsetDate(-1);
  if (yesterday.getMonth() === today.getMonth()) {
    const yesterdayLabel = formatCalendarAriaLabel(yesterday);
    const tile = this.page
      .locator('.react-calendar button.react-calendar__tile:visible')
      .filter({ has: this.page.locator(`abbr[aria-label="${yesterdayLabel}"]`) });
    await expect(tile.first()).toBeDisabled();
  }
});

Then('I should see the booking limit message', async function () {
  await expect(this.page.locator('p', { hasText: 'Booking open for travel upto' })).toBeVisible();
});

Then('dates after the advance booking limit should be disabled', async function () {
  await expect(this.page.locator('.react-calendar__navigation__next-button')).toBeDisabled();
  await expect(this.page.locator('.react-calendar button.react-calendar__tile[disabled]').first()).toBeDisabled();
});

Then('the field should not have any text input box', async function () {
  await expect(this.page.locator('[data-testid="search-form-calendar"] input')).toHaveCount(0);
});

Then('the departure date should stay unchanged', async function () {
  await expect(this.page.locator('[data-testid="calendar"] > span')).toHaveText(this.initialDateText);
});

Then('the page should have no errors and the calendar should still open', async function () {
  await openCalendar(this.page);
  await expect(this.page.locator('.react-calendar')).toBeVisible();
  expect(this.pageErrors).toEqual([]);
});

When('I search for trains using Excel DataTable cells', async function (dataTable) {
  const entries = readExcelRowsFromDataTable(dataTable);
  this.trainDateSearchDataTableCount = 0;

  for (let i = 0; i < entries.length; i++) {
    if (i > 0) {
      await this.trainAction.navigateToTrains();
    }
    const { value, row } = entries[i];
    const origin = (row.origin || value).trim();
    const destination = (row.destination || 'CSTM').trim();
    const quickOption = (row.quickOption || 'Tomorrow').trim();
    const offsetDays = Number(row.offsetDays || (quickOption === 'Day After' ? 2 : 1));
    const targetDate = getOffsetDate(offsetDays);
    const urlDate = formatUrlDate(targetDate);

    await this.trainAction.fillOriginAndDestination(origin, destination);
    await clickQuickOption(this.page, quickOption);
    await this.trainAction.clickSearch();

    await expect(this.page).toHaveURL(new RegExp(`/trains/search-pwa/from/${origin}/to/${destination}/${urlDate}`));
    await expect(this.page).toHaveTitle(new RegExp(formatShortDayMonth(targetDate)));
    this.trainDateSearchDataTableCount++;
  }
});

Then('all Excel DataTable train search results should match', async function () {
  expect(this.trainDateSearchDataTableCount).toBeGreaterThan(0);
});

When('I try typing invalid dates from Excel DataTable cells', async function (dataTable) {
  const entries = readExcelCellsFromDataTable(dataTable);
  this.invalidDateDataTableCount = 0;

  for (let i = 0; i < entries.length; i++) {
    if (i > 0) {
      await this.trainAction.navigateToTrains();
    }
    const dateValue = this.page.locator('[data-testid="calendar"] > span');
    const initialDateText = (await dateValue.innerText()).trim();

    await dateValue.click();
    await this.page.keyboard.type(entries[i].value);
    await expect(this.page.locator('[data-testid="search-form-calendar"] input')).toHaveCount(0);
    await expect(dateValue).toHaveText(initialDateText);
    this.invalidDateDataTableCount++;
  }
});

Then('departure date should stay unchanged for all Excel DataTable invalid dates', async function () {
  expect(this.invalidDateDataTableCount).toBeGreaterThan(0);
});