// BDD/stepDefinitions/BusSearchParameterized.steps.js
import { Given, When, Then } from '@cucumber/cucumber';
import { expect as baseExpect } from '@playwright/test';
import { loadTestData, resolveTestDataFile, loadWorldExcelData } from '../../../utils/testDataReader.js';

const expect = baseExpect.configure({ timeout: 15000 });

const BDD_JSON_PATH = resolveTestDataFile('busSearchData.json');
const EXCEL_SHEET_NAME = 'Sheet1';

// Load JSON and Excel test data via dataReader for data-driven step execution
const {
  jsonData: bddJsonData,
  getExcelRow: getExcelData,
  getJsonTestCase,
} = loadTestData({
  jsonFile: 'busSearchData.json',
  excelFile: 'busSearchData.xlsx',
  sheetName: EXCEL_SHEET_NAME,
});

const busSearchUrlRegex = new RegExp(bddJsonData.urls.busSearchRegex);
const searchResultsUrlRegex = new RegExp(bddJsonData.urls.searchResultsRegex);

function getActiveSearchRow(world, testCaseId, dataTable) {
  if (dataTable && typeof dataTable.raw === 'function') {
    return loadWorldExcelData(world, dataTable).primaryRow;
  }
  if (testCaseId) {
    return getExcelData(testCaseId);
  }
  if (world.excelRow) {
    return world.excelRow;
  }
  throw new Error('No Excel test data loaded. Call the DataTable step or pass a testCaseId.');
}

function resolveSearchCities(row) {
  const hasSearchCols =
    Object.prototype.hasOwnProperty.call(row, 'searchSourceCity') ||
    Object.prototype.hasOwnProperty.call(row, 'searchDestinationCity');
  return {
    sourceCity: hasSearchCols ? row.searchSourceCity : row.sourceCity,
    destinationCity: hasSearchCols ? row.searchDestinationCity : row.destinationCity,
  };
}

function resolveSearchErrorMessage(row, testCaseId) {
  const id = testCaseId || row?.testCaseId;
  const fromJson = id && bddJsonData.testCases?.[id]?.errorKey;
  const fromOutcome =
    row?.expectedOutcome === 'origin_error'
      ? 'origin'
      : row?.expectedOutcome === 'destination_error' || row?.expectedOutcome === 'same_city_blocked'
        ? 'destination'
        : '';
  const errorKey = fromJson || fromOutcome;
  const expectedMessage = bddJsonData.validationMessages[errorKey];
  if (!expectedMessage) {
    throw new Error(`Validation message "${errorKey}" missing in "${BDD_JSON_PATH}".`);
  }
  return expectedMessage;
}

async function runBusSearch(world, row) {
  const { sourceCity, destinationCity } = resolveSearchCities(row);
  await world.busAction.searchBuses(sourceCity, destinationCity);
}

async function runSelectSingleCity(world, row) {
  const { sourceCity, destinationCity } = resolveSearchCities(row);
  if (row.field === 'source') {
    await world.busAction.selectSourceCity(sourceCity);
  } else if (row.field === 'destination') {
    await world.busAction.selectDestinationCity(destinationCity);
  } else {
    throw new Error(`Unsupported Excel field "${row.field}" for "${row.testCaseId}".`);
  }
}

async function runTypeSearchText(world, row) {
  if (row.field === 'source') {
    await world.busAction.typeSourceCity(row.searchText);
  } else if (row.field === 'destination') {
    await world.busAction.typeDestinationCity(row.searchText);
  } else {
    throw new Error(`Unsupported Excel field "${row.field}" for "${row.testCaseId}".`);
  }
}

async function runQuickDateOption(world, row) {
  if (row.dateOption === 'Today') {
    await world.busAction.selectTodayOption();
  } else if (row.dateOption === 'Tomorrow') {
    await world.busAction.selectTomorrowOption();
  } else {
    throw new Error(`Unsupported Excel dateOption "${row.dateOption}" for "${row.testCaseId}".`);
  }
}

Given('the user is on the Ixigo bus search page', async function () {
  await this.busAction.openBusSearchPage();
});

Given('the user loads bus search test data from Excel', async function (dataTable) {
  loadWorldExcelData(this, dataTable);
});

When('the user searches for buses using Excel row {string}', async function (testCaseId) {
  await runBusSearch(this, getExcelData(testCaseId));
});

When('the user searches for buses using loaded Excel data', async function () {
  await runBusSearch(this, getActiveSearchRow(this));
});

When('the user searches for buses using JSON test case {string}', async function (testCaseId) {
  const { sourceCity, destinationCity } = getJsonTestCase(testCaseId);
  await this.busAction.searchBuses(sourceCity, destinationCity);
});

Then('the bus search results page should be displayed per JSON expectations', async function () {
  await expect(this.page).toHaveURL(searchResultsUrlRegex, { timeout: 45000 });
  await expect(this.busAction.busPage.resultsCountBanner).toBeVisible({ timeout: 45000 });
  await expect(this.busAction.busPage.selectSeatsButtons.first()).toBeVisible();
});

When('the user selects single city using Excel row {string}', async function (testCaseId) {
  await runSelectSingleCity(this, getExcelData(testCaseId));
});

When('the user selects single city using loaded Excel data', async function () {
  await runSelectSingleCity(this, getActiveSearchRow(this));
});

When('the user enters identical source and destination cities using Excel row {string}', async function (testCaseId) {
  const row = getExcelData(testCaseId);
  const { sourceCity, destinationCity } = resolveSearchCities(row);
  await this.busAction.selectSourceCity(sourceCity);
  await this.busAction.typeDestinationCity(destinationCity);
});

When('the user enters identical source and destination cities using loaded Excel data', async function () {
  const row = getActiveSearchRow(this);
  const { sourceCity, destinationCity } = resolveSearchCities(row);
  await this.busAction.selectSourceCity(sourceCity);
  await this.busAction.typeDestinationCity(destinationCity);
});

Then('the exact main city suggestion from Excel row {string} should not be shown', async function (testCaseId) {
  const { destinationCity } = resolveSearchCities(getExcelData(testCaseId));
  await expect(this.busAction.busPage.exactMainCitySuggestion(destinationCity)).toHaveCount(0);
});

Then('the exact main city suggestion from loaded Excel data should not be shown', async function () {
  const { destinationCity } = resolveSearchCities(getActiveSearchRow(this));
  await expect(this.busAction.busPage.exactMainCitySuggestion(destinationCity)).toHaveCount(0);
});

When('the user types city search text using Excel row {string}', async function (testCaseId) {
  await runTypeSearchText(this, getExcelData(testCaseId));
});

When('the user types city search text using loaded Excel data', async function () {
  await runTypeSearchText(this, getActiveSearchRow(this));
});

Then('the city suggestions dropdown should show matching results from Excel row {string}', async function (testCaseId) {
  const { searchText } = getExcelData(testCaseId);
  await expect(this.busAction.busPage.autoCompleteDropdown).toBeVisible();
  await expect(this.busAction.busPage.suggestionByCity(searchText).first()).toBeVisible();
});

Then('the city suggestions dropdown should show matching results from loaded Excel data', async function () {
  const { searchText } = getActiveSearchRow(this);
  await expect(this.busAction.busPage.autoCompleteDropdown).toBeVisible();
  await expect(this.busAction.busPage.suggestionByCity(searchText).first()).toBeVisible();
});

Given('the user selects source and destination cities using Excel row {string}', async function (testCaseId) {
  const { sourceCity, destinationCity } = resolveSearchCities(getExcelData(testCaseId));
  await this.busAction.selectSourceCity(sourceCity);
  await this.busAction.selectDestinationCity(destinationCity);
});

Given('the user selects source and destination cities using loaded Excel data', async function () {
  const { sourceCity, destinationCity } = resolveSearchCities(getActiveSearchRow(this));
  await this.busAction.selectSourceCity(sourceCity);
  await this.busAction.selectDestinationCity(destinationCity);
});

When('the user clicks the swap cities control', async function () {
  this.sourceBefore = await this.busAction.getInputValue(this.busAction.busPage.sourceInput);
  this.destBefore = await this.busAction.getInputValue(this.busAction.busPage.destinationInput);
  await this.busAction.swapCities();
});

Then('the source and destination cities should be exchanged', async function () {
  await expect(this.busAction.busPage.sourceInput).toHaveValue(this.destBefore);
  await expect(this.busAction.busPage.destinationInput).toHaveValue(this.sourceBefore);
});

When('the user clicks the search button', async function () {
  await this.busAction.clickSearch();
});

Then('the user should remain on the bus search page', async function () {
  await expect(this.page).toHaveURL(busSearchUrlRegex);
});

Then('the expected city error message for {string} from JSON should be displayed', async function (testCaseId) {
  const expectedMessage = resolveSearchErrorMessage(this.excelRow, testCaseId);
  await expect(this.page.getByText(expectedMessage)).toBeVisible();
});

Then('the expected city error message from JSON should be displayed', async function () {
  const expectedMessage = resolveSearchErrorMessage(this.excelRow, this.testCaseId);
  await expect(this.page.getByText(expectedMessage)).toBeVisible();
});

When('the user clicks the quick date option using Excel row {string}', async function (testCaseId) {
  await runQuickDateOption(this, getExcelData(testCaseId));
});

When('the user clicks the quick date option using loaded Excel data', async function () {
  await runQuickDateOption(this, getActiveSearchRow(this));
});

Then('the journey date input should match the offset for {string} from JSON', async function (testCaseId) {
  const { offsetDays } = getJsonTestCase(testCaseId);
  const expectedDate = this.busAction.getFormattedDate(Number(offsetDays));
  await expect(this.busAction.busPage.journeyDateInput).toHaveValue(expectedDate);
});

Then('the journey date input should match the offset from JSON', async function () {
  const offsetDays =
    this.excelRow && this.excelRow.offsetDays !== '' && this.excelRow.offsetDays !== undefined
      ? Number(this.excelRow.offsetDays)
      : Number(getJsonTestCase(this.testCaseId).offsetDays);
  const expectedDate = this.busAction.getFormattedDate(offsetDays);
  await expect(this.busAction.busPage.journeyDateInput).toHaveValue(expectedDate);
});

When('the user opens the journey calendar and clicks a past date', async function () {
  this.initialDate = await this.busAction.getInputValue(this.busAction.busPage.journeyDateInput);
  await this.busAction.openJourneyCalendar();

  const today = new Date();
  this.pastDateCell =
    today.getDate() > 1
      ? this.busAction.busPage.calendarDateCell(
          today.getDate() - 1,
          today.getMonth() + 1,
          today.getFullYear()
        )
      : this.busAction.busPage.disabledCalendarDates.last();

  await expect(this.pastDateCell).toBeVisible();
  await this.pastDateCell.click({ force: true });
});

Then('the past date cell should be disabled per JSON styles and the journey date should remain unchanged', async function () {
  await expect(this.pastDateCell).toHaveCSS('pointer-events', bddJsonData.disabledCellStyles.pointerEvents);
  await expect(this.pastDateCell).toHaveCSS('opacity', bddJsonData.disabledCellStyles.opacity);
  await expect(this.busAction.busPage.journeyDateInput).toHaveValue(this.initialDate);
});
