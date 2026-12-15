// tests/TestScripts/TestScriptTrain.js
const { test, expect } = require('@playwright/test');
const { PageActionTrain } = require('../PageAction/PageActionTrain');

test.describe('TC_TrainDate_02 (REQ_Train_02) - Departure Date, Quick Options & Tatkal Label', () => {
  /** @type {PageActionTrain} */
  let trainAction;

  test.beforeEach(async ({ page }) => {
    trainAction = new PageActionTrain(page);
    await trainAction.navigateToTrains();
  });

  // 1. Default departure date is set to a valid upcoming date on page load
  test('TC_01: Default departure date is set on load', async () => {
    const allowedDefaults = [
      trainAction.formatFieldDate(trainAction.getOffsetDate(0)),
      trainAction.formatFieldDate(trainAction.getOffsetDate(1)),
      trainAction.formatFieldDate(trainAction.getOffsetDate(2)),
    ];

    await expect(trainAction.pageObj.dateValue).toHaveText(
      /^(Sun|Mon|Tue|Wed|Thu|Fri|Sat), \d{2} [A-Z][a-z]{2}$/
    );
    const actualDefault = await trainAction.getElementText(trainAction.pageObj.dateValue);
    expect(allowedDefaults).toContain(actualDefault);
  });

  // 2. To validate that the Tomorrow option sets tomorrow's date
  test('TC_02: Tomorrow option sets tomorrow date', async () => {
    const expectedTomorrow = trainAction.formatFieldDate(trainAction.getOffsetDate(1));
    await trainAction.clickTomorrow();
    await expect(trainAction.pageObj.dateValue).toHaveText(expectedTomorrow);
  });

  // 3. To validate that the Day After option sets the date two days from today
  test('TC_03: Day After option sets date two days from today', async () => {
    const expectedDayAfter = trainAction.formatFieldDate(trainAction.getOffsetDate(2));
    await trainAction.clickDayAfter();
    await expect(trainAction.pageObj.dateValue).toHaveText(expectedDayAfter);
  });

  // 4. To validate that user can pick a date from the calendar
  test('TC_04: User can pick a date from the calendar', async () => {
    const targetDate = trainAction.getOffsetDate(5);
    await trainAction.selectDateFromCalendar(targetDate);

    await expect(trainAction.pageObj.calendarPopup).toBeHidden();
    await expect(trainAction.pageObj.dateValue).toHaveText(trainAction.formatFieldDate(targetDate));
  });

  // 5. To validate that the selected date is used in the search results
  test('TC_05: Selected date is used in the search results', async ({ page }) => {
    const targetDate = trainAction.getOffsetDate(2);
    await trainAction.fillOriginAndDestination('NDLS', 'CSTM');
    await trainAction.clickDayAfter();
    await trainAction.clickSearch();

    const expectedUrlDate = trainAction.formatUrlDate(targetDate);
    await expect(page).toHaveURL(new RegExp(`/trains/search-pwa/from/NDLS/to/CSTM/${expectedUrlDate}`));
    await expect(page).toHaveTitle(new RegExp(trainAction.formatShortDayMonth(targetDate)));
  });

  // 6. To validate that the calendar opens on clicking the date field
  test('TC_06: Calendar opens on clicking the date field', async () => {
    await expect(trainAction.pageObj.calendarPopup).toBeHidden();
    await trainAction.openCalendar();
    await expect(trainAction.pageObj.calendarPopup).toBeVisible();
  });

  // 7. To validate that today's date can be selected
  test('TC_07: Today date can be selected', async () => {
    const today = trainAction.getOffsetDate(0);

    await trainAction.clickTomorrow();
    await trainAction.selectDateFromCalendar(today);

    await expect(trainAction.pageObj.dateValue).toHaveText(trainAction.formatFieldDate(today));
  });

  // 8. To validate that date can be changed from a quick option to a calendar date
  test('TC_08: Date can be changed from quick option to calendar date', async () => {
    const tomorrow = trainAction.getOffsetDate(1);
    const customDate = trainAction.getOffsetDate(7);

    await trainAction.clickTomorrow();
    await expect(trainAction.pageObj.dateValue).toHaveText(trainAction.formatFieldDate(tomorrow));

    await trainAction.selectDateFromCalendar(customDate);
    await expect(trainAction.pageObj.dateValue).toHaveText(trainAction.formatFieldDate(customDate));
  });

  // 9. To validate that the Tomorrow option shows the Tatkal Open label
  test('TC_09: Tomorrow option shows the Tatkal Open label', async () => {
    await expect(trainAction.pageObj.tomorrowOption).toContainText('Tatkal Open');
  });

  // 10. To validate that quick options still show correct dates after picking a far date
  test('TC_10: Quick options show correct dates after picking a far date', async () => {
    const farDate = trainAction.getOffsetDate(30);
    const tomorrow = trainAction.getOffsetDate(1);
    const dayAfter = trainAction.getOffsetDate(2);

    await trainAction.selectDateFromCalendar(farDate);
    await expect(trainAction.pageObj.dateValue).toHaveText(trainAction.formatFieldDate(farDate));

    await trainAction.clickTomorrow();
    await expect(trainAction.pageObj.dateValue).toHaveText(trainAction.formatFieldDate(tomorrow));

    await trainAction.clickDayAfter();
    await expect(trainAction.pageObj.dateValue).toHaveText(trainAction.formatFieldDate(dayAfter));
  });

  // 11. Day After option shows the Tatkal Open label (matching live site behavior)
  test('TC_11: Day After option shows the Tatkal Open label', async () => {
    await expect(trainAction.pageObj.dayAfterOption).toContainText('Tatkal Open');
  });

  // 12. To validate that a past date cannot be selected
  test('TC_12: Past date cannot be selected', async () => {
    await trainAction.openCalendar();
    await expect(trainAction.pageObj.prevMonthButton).toBeDisabled();

    const today = trainAction.getOffsetDate(0);
    const yesterday = trainAction.getOffsetDate(-1);
    if (yesterday.getMonth() === today.getMonth()) {
      await expect(trainAction.getDayTile(yesterday).first()).toBeDisabled();
    }
  });

  // 13. To validate that a date beyond the advance booking limit cannot be selected
  test('TC_13: Date beyond advance booking limit cannot be selected', async () => {
    await trainAction.openCalendar();
    await expect(trainAction.pageObj.bookingLimitFooter).toBeVisible();

    await trainAction.navigateToMaxAllowedMonth();
    await expect(trainAction.pageObj.nextMonthButton).toBeDisabled();
    await expect(trainAction.pageObj.disabledTiles.first()).toBeDisabled();
  });

  // 14. To validate that an invalid date cannot be typed in the date field
  test('TC_14: Invalid date cannot be typed in the date field', async ({ page }) => {
    await expect(trainAction.pageObj.calendarInputElements).toHaveCount(0);

    const initialText = await trainAction.getElementText(trainAction.pageObj.dateValue);
    await trainAction.pageObj.dateValue.click();
    await page.keyboard.type('99/99/9999');

    await expect(trainAction.pageObj.dateValue).toHaveText(initialText);
  });

  // 15. To validate that quickly clicking the date options does not break the page
  test('TC_15: Rapidly clicking date options does not break the page', async ({ page }) => {
    const pageErrors = [];
    page.on('pageerror', (err) => {
      if (!/access control checks/i.test(err.message)) {
        pageErrors.push(err.message);
      }
    });

    for (let i = 0; i < 5; i++) {
      await trainAction.clickTomorrow();
      await trainAction.clickDayAfter();
    }

    await trainAction.clickTomorrow();
    await expect(trainAction.pageObj.dateValue).toHaveText(
      trainAction.formatFieldDate(trainAction.getOffsetDate(1))
    );

    await trainAction.openCalendar();
    await expect(trainAction.pageObj.calendarPopup).toBeVisible();
    expect(pageErrors).toEqual([]);
  });
});