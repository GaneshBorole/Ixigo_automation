// BDD/stepDefinitions/BusSearchParameterized.steps.js
const { Given, When, Then } = require('@cucumber/cucumber');
const { expect: baseExpect } = require('@playwright/test');
const { loadTestData, resolveTestDataFile } = require('./dataReader.js');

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

Given('the user is on the Ixigo bus search page', async function () {
  await this.busAction.openBusSearchPage();
});

When('the user searches for buses using Excel row {string}', async function (testCaseId) {
  const { sourceCity, destinationCity } = getExcelData(testCaseId);
  await this.busAction.searchBuses(sourceCity, destinationCity);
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
  const { field, sourceCity, destinationCity } = getExcelData(testCaseId);
  if (field === 'source') {
    await this.busAction.selectSourceCity(sourceCity);
  } else if (field === 'destination') {
    await this.busAction.selectDestinationCity(destinationCity);
  } else {
    throw new Error(`Unsupported Excel field "${field}" for "${testCaseId}".`);
  }
});

When('the user enters identical source and destination cities using Excel row {string}', async function (testCaseId) {
  const { sourceCity, destinationCity } = getExcelData(testCaseId);
  await this.busAction.selectSourceCity(sourceCity);
  await this.busAction.typeDestinationCity(destinationCity);
});

Then('the exact main city suggestion from Excel row {string} should not be shown', async function (testCaseId) {
  const { destinationCity } = getExcelData(testCaseId);
  await expect(this.busAction.busPage.exactMainCitySuggestion(destinationCity)).toHaveCount(0);
});

When('the user types city search text using Excel row {string}', async function (testCaseId) {
  const { field, searchText } = getExcelData(testCaseId);
  if (field === 'source') {
    await this.busAction.typeSourceCity(searchText);
  } else if (field === 'destination') {
    await this.busAction.typeDestinationCity(searchText);
  } else {
    throw new Error(`Unsupported Excel field "${field}" for "${testCaseId}".`);
  }
});

Then('the city suggestions dropdown should show matching results from Excel row {string}', async function (testCaseId) {
  const { searchText } = getExcelData(testCaseId);
  await expect(this.busAction.busPage.autoCompleteDropdown).toBeVisible();
  await expect(this.busAction.busPage.suggestionByCity(searchText).first()).toBeVisible();
});

Given('the user selects source and destination cities using Excel row {string}', async function (testCaseId) {
  const { sourceCity, destinationCity } = getExcelData(testCaseId);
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
  const { errorKey } = getJsonTestCase(testCaseId);
  const expectedMessage = bddJsonData.validationMessages[errorKey];
  if (!expectedMessage) {
    throw new Error(`Validation message "${errorKey}" missing in "${BDD_JSON_PATH}".`);
  }
  await expect(this.page.getByText(expectedMessage)).toBeVisible();
});

When('the user clicks the quick date option using Excel row {string}', async function (testCaseId) {
  const { dateOption } = getExcelData(testCaseId);
  if (dateOption === 'Today') {
    await this.busAction.selectTodayOption();
  } else if (dateOption === 'Tomorrow') {
    await this.busAction.selectTomorrowOption();
  } else {
    throw new Error(`Unsupported Excel dateOption "${dateOption}" for "${testCaseId}".`);
  }
});

Then('the journey date input should match the offset for {string} from JSON', async function (testCaseId) {
  const { offsetDays } = getJsonTestCase(testCaseId);
  const expectedDate = this.busAction.getFormattedDate(Number(offsetDays));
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
