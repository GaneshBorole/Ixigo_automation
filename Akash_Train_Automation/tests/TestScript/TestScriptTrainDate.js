const { test, expect } = require('@playwright/test');
const { PageActionTrainDate } = require('../PageAction/PageActionTrainDate');
const { readExcelData, readJsonData } = require('../Utils/dataReader');

const excelRows = readExcelData('testData/trainDateData.xlsx', 'DateOffsets');
const jsonData = readJsonData('testData/trainDateData.json');

test.describe('TC_TrainDate_02 (REQ_Train_02) - Departure Date and Calendar Selection', () => {
  /** @type {PageActionTrainDate} */
  let dateActions;

  test.beforeEach(async ({ page }) => {
    dateActions = new PageActionTrainDate(page);
    await dateActions.openTrainsPageReady();
  });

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
});
