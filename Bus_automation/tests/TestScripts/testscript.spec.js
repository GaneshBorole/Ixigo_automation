// tests/TestScript/testscript.spec.js
const { test, expect } = require('@playwright/test');
const { BaseClass } = require('../BaseLibrary/baseclass.js');
const { BusSearchPageAction } = require('../PageAction/pageaction.js');

const testDataJson = BaseClass.readJsonData('busSearchData.json');
const excelRows = BaseClass.readExcelData('busSearchData.xlsx', 'BusSearch');
const tcData = Object.fromEntries(excelRows.map((row) => [row.testCaseId, row]));

const busSearchUrlRegex = new RegExp(testDataJson.urls.busSearchRegex);
const searchResultsUrlRegex = new RegExp(testDataJson.urls.searchResultsRegex);

test.describe(`${testDataJson.suite} - Bus Search Functional Testing (${testDataJson.requirement})`, () => {
  /** @type {BusSearchPageAction} */
  let busAction;

  test.beforeEach(async ({ page }) => {
    busAction = new BusSearchPageAction(page);
    await busAction.openBusSearchPage();
  });

  test('TC_01: Validate that buses are displayed for a valid source and destination', async ({ page }) => {
    const { sourceCity, destinationCity } = tcData.TC_01;
    await busAction.searchBuses(sourceCity, destinationCity);

    await expect(page).toHaveURL(searchResultsUrlRegex, { timeout: 30000 });
    await expect(busAction.busPage.resultsCountBanner).toBeVisible({ timeout: 30000 });
    await expect(busAction.busPage.selectSeatsButtons.first()).toBeVisible();
  });

  test('TC_02: Validate that search is blocked when the source city is empty', async ({ page }) => {
    const { destinationCity } = tcData.TC_02;
    await busAction.selectDestinationCity(destinationCity);
    await busAction.clickSearch();

    await expect(page).toHaveURL(busSearchUrlRegex);
    await expect(busAction.busPage.originErrorMessage).toBeVisible();
  });

  test('TC_03: Validate that search is blocked when the destination city is empty', async ({ page }) => {
    const { sourceCity } = tcData.TC_03;
    await busAction.selectSourceCity(sourceCity);
    await busAction.clickSearch();

    await expect(page).toHaveURL(busSearchUrlRegex);
    await expect(busAction.busPage.destinationErrorMessage).toBeVisible();
  });

  test('TC_04: Validate that the same source and destination cannot be searched', async ({ page }) => {
    const { sourceCity, destinationCity } = tcData.TC_04;
    await busAction.selectSourceCity(sourceCity);
    await busAction.typeDestinationCity(destinationCity);

    await expect(busAction.busPage.exactMainCitySuggestion(destinationCity)).toHaveCount(0);

    await busAction.clickSearch();
    await expect(page).toHaveURL(busSearchUrlRegex);
    await expect(busAction.busPage.destinationErrorMessage).toBeVisible();
  });

  test('TC_05: Validate that city suggestions appear while typing in the source field', async () => {
    const { sourceCity } = tcData.TC_05;
    await busAction.typeSourceCity(sourceCity);

    await expect(busAction.busPage.autoCompleteDropdown).toBeVisible();
    await expect(busAction.busPage.suggestionByCity(sourceCity).first()).toBeVisible();
  });

  test('TC_06: Validate that city suggestions appear while typing in the destination field', async () => {
    const { destinationCity } = tcData.TC_06;
    await busAction.typeDestinationCity(destinationCity);

    await expect(busAction.busPage.autoCompleteDropdown).toBeVisible();
    await expect(busAction.busPage.suggestionByCity(destinationCity).first()).toBeVisible();
  });

  test('TC_07: Validate that the source and destination swap control exchanges the cities', async () => {
    const { sourceCity, destinationCity } = tcData.TC_07;
    await busAction.selectSourceCity(sourceCity);
    await busAction.selectDestinationCity(destinationCity);

    const sourceBefore = await busAction.getInputValue(busAction.busPage.sourceInput);
    const destBefore = await busAction.getInputValue(busAction.busPage.destinationInput);

    await busAction.swapCities();

    await expect(busAction.busPage.sourceInput).toHaveValue(destBefore);
    await expect(busAction.busPage.destinationInput).toHaveValue(sourceBefore);
  });

  test('TC_08: Validate that the Today option selects the current date', async () => {
    const expectedToday = busAction.getFormattedDate(Number(tcData.TC_08.dateOffset));

    await busAction.selectTodayOption();

    await expect(busAction.busPage.journeyDateInput).toHaveValue(expectedToday);
  });

  test('TC_09: Validate that the Tomorrow option selects the next date', async () => {
    const expectedTomorrow = busAction.getFormattedDate(Number(tcData.TC_09.dateOffset));

    await busAction.selectTomorrowOption();

    await expect(busAction.busPage.journeyDateInput).toHaveValue(expectedTomorrow);
  });

  test('TC_10: Validate that a past journey date cannot be submitted', async ({ page }) => {
    const initialDate = await busAction.getInputValue(busAction.busPage.journeyDateInput);
    await busAction.openJourneyCalendar();

    const today = new Date();
    const pastDateCell =
      today.getDate() > 1
        ? busAction.busPage.calendarDateCell(
            today.getDate() - 1,
            today.getMonth() + 1,
            today.getFullYear()
          )
        : busAction.busPage.disabledCalendarDates.last();

    await expect(pastDateCell).toBeVisible();
    await expect(pastDateCell).toHaveCSS('pointer-events', testDataJson.disabledCellStyles.pointerEvents);
    await expect(pastDateCell).toHaveCSS('opacity', testDataJson.disabledCellStyles.opacity);

    await pastDateCell.click({ force: true });
    await expect(busAction.busPage.journeyDateInput).toHaveValue(initialDate);
    await expect(page).toHaveURL(busSearchUrlRegex);
  });
});
