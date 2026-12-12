/**
 * PageObjectTrainDate stores locators for departure date and calendar controls on ixigo Trains.
 */
class PageObjectTrainDate {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.trainsUrl = 'https://www.ixigo.com/trains';

    this.calendarField = page.locator('[data-testid="calendar"] span').first();
    this.tomorrowOption = page.locator('[data-testid="tomorrow"]').first();
    this.dayAfterOption = page.locator('[data-testid="day-after-tomorrow"]').first();
    this.calendarPopup = page.locator('.react-calendar').first();
    this.nextMonthButton = this.calendarPopup.locator('button.react-calendar__navigation__next-button').first();
  }

  /**
   * Returns the calendar tile button matching an exact aria-label (e.g. "December 15, 2026").
   * @param {string} ariaLabel
   * @returns {import('@playwright/test').Locator}
   */
  getCalendarDayTile(ariaLabel) {
    return this.calendarPopup
      .locator('button.react-calendar__tile')
      .filter({ has: this.page.locator(`abbr[aria-label="${ariaLabel}"]`) })
      .first();
  }
}

module.exports = { PageObjectTrainDate };
