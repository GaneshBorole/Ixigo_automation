// Playwright test suite for Departure Date & Calendar Selection (reads data paths from TrainDate.feature)
const { test, expect } = require('@playwright/test');
const { PageActionTrainDate } = require('../PageAction/PageActionTrainDate');
const {
  readExcelData,
  readExcelCell,
  readJsonData,
  getDataPathsFromFeature,
  getCellDataTableFromFeature,
} = require('../Utils/dataReader');

// Get Excel and JSON paths from TrainDate.feature so changing paths never requires editing JS code
const { excelPath, sheetName, jsonPath } = getDataPathsFromFeature('TrainDate.feature');
const excelRows = readExcelData(excelPath, sheetName);
const jsonData = readJsonData(jsonPath);
const dynamicDateCells = getCellDataTableFromFeature('TrainDate.feature', '@TC_10');
const dynamicStationCells = getCellDataTableFromFeature('TrainDate.feature', '@TC_11');

test.describe('TC_TrainDate_02 (REQ_Train_02) - Departure Date and Calendar Selection', () => {
  /** @type {PageActionTrainDate} */
  let dateActions;

  // Before each test case: open ixigo Trains page and wait until date controls are ready
  test.beforeEach(async ({ page }) => {
    dateActions = new PageActionTrainDate(page);
    await dateActions.openTrainsPageReady();
  });

  // Check default date shown on page load matches Excel offset 0 (today)
  test('TC_01: Validate that the default departure date matches Excel offset (today)', async () => {
    const row = excelRows.find((r) => r.tcId === 'TC_01');
    const expected = dateActions.getFormattedDate(row.daysAhead).uiText;
    const actual = await dateActions.getDisplayedDate();
    expect(actual).toBe(expected);
  });

  test('TC_02: Validate that the Tomorrow option sets tomorrow date (Excel)', async () => {
    const row = excelRows.find((r) => r.tcId === 'TC_02');
    await dateActions.selectQuickOption('tomorrow');
    const expected = dateActions.getFormattedDate(row.daysAhead).uiText;
    expect(await dateActions.getDisplayedDate()).toBe(expected);
  });

  test('TC_03: Validate that the Day After option sets the date two days from today (Excel)', async () => {
    const row = excelRows.find((r) => r.tcId === 'TC_03');
    await dateActions.selectQuickOption('dayAfter');
    const expected = dateActions.getFormattedDate(row.daysAhead).uiText;
    expect(await dateActions.getDisplayedDate()).toBe(expected);
  });

  test('TC_04: Validate that user can pick a date from the calendar (Excel)', async () => {
    const row = excelRows.find((r) => r.tcId === 'TC_04');
    const picked = await dateActions.selectCalendarDateDaysAhead(row.daysAhead);
    expect(await dateActions.getDisplayedDate()).toBe(picked.uiText);
  });

  test('TC_05: Validate that the selected date is used in the search results (JSON)', async ({ page }) => {
    const cfg = jsonData.searchWithDate;
    const picked = await dateActions.selectCalendarDateDaysAhead(cfg.daysAhead);
    await dateActions.trainActions.searchTrains(
      cfg.fromQuery,
      new RegExp(cfg.fromMatch, 'i'),
      cfg.toQuery,
      new RegExp(cfg.toMatch, 'i')
    );
    await expect(page).toHaveURL(new RegExp(picked.urlDate), { timeout: 20000 });
  });

  test('TC_06: Validate that the calendar opens on clicking the date field', async () => {
    await dateActions.openCalendarPopup();
    await expect(dateActions.datePage.calendarPopup).toBeVisible();
  });

  test('TC_07: Validate that today date can be selected (Excel)', async () => {
    const row = excelRows.find((r) => r.tcId === 'TC_07');
    await dateActions.selectQuickOption('dayAfter');
    const pickedToday = await dateActions.selectCalendarDateDaysAhead(row.daysAhead);
    expect(await dateActions.getDisplayedDate()).toBe(pickedToday.uiText);
  });

  test('TC_08: Validate that date can be changed from a quick option to a calendar date (JSON)', async () => {
    const cfg = jsonData.quickToCalendar;
    await dateActions.selectQuickOption(cfg.quickOption);
    const quickDate = await dateActions.getDisplayedDate();

    const picked = await dateActions.selectCalendarDateDaysAhead(cfg.calendarDaysAhead);
    const updatedDate = await dateActions.getDisplayedDate();

    expect(updatedDate).toBe(picked.uiText);
    expect(updatedDate).not.toBe(quickDate);
  });

  test('TC_09: Validate that the Tomorrow option shows the Tatkal Open label (JSON)', async () => {
    const expectedLabel = jsonData.tatkalLabel.expectedLabel;
    await expect(dateActions.datePage.tomorrowOption).toContainText(expectedLabel);
  });

  // Read file name, sheet name, and cell refs (A2, A4) directly from TrainDate.feature DataTable
  test('TC_10: Validate departure dates from dynamic Excel file/sheet/cell DataTable', async () => {
    expect(dynamicDateCells.length).toBeGreaterThan(0);
    for (const row of dynamicDateCells) {
      const daysAhead = Number(readExcelCell(row.file, row.sheet, row.cell));
      const picked = await dateActions.selectCalendarDateDaysAhead(daysAhead);
      expect(await dateActions.getDisplayedDate()).toBe(picked.uiText);
    }
  });

  // Read From/To station cells (A2, A4) from the second 2-sheet Excel file via TrainDate.feature DataTable
  test('TC_11: Validate train search using dynamic station cells from second Excel file', async ({ page }) => {
    expect(dynamicStationCells.length).toBeGreaterThanOrEqual(2);
    const fromStation = String(
      readExcelCell(dynamicStationCells[0].file, dynamicStationCells[0].sheet, dynamicStationCells[0].cell)
    );
    const toStation = String(
      readExcelCell(dynamicStationCells[1].file, dynamicStationCells[1].sheet, dynamicStationCells[1].cell)
    );
    await dateActions.trainActions.searchTrains(
      fromStation,
      new RegExp(fromStation, 'i'),
      toStation,
      new RegExp(toStation, 'i')
    );
    await expect(page).not.toHaveURL('https://www.ixigo.com/trains', { timeout: 15000 });
  });
});
