/**
 * PageObjectTrainDate stores locators for the Departure Date box, quick buttons (Tomorrow / Day After),
 * and the popup calendar on ixigo Trains.
 */
class PageObjectTrainDate {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.trainsUrl = 'https://www.ixigo.com/trains';

    // Date text shown inside the search bar
    this.calendarField = page.locator('[data-testid="calendar"] span').first();
    // Quick date buttons next to the date box
    this.tomorrowOption = page.locator('[data-testid="tomorrow"]').first();
    this.dayAfterOption = page.locator('[data-testid="day-after-tomorrow"]').first();
    // Calendar popup container and next-month arrow button
    this.calendarPopup = page.locator('.react-calendar').first();
    this.nextMonthButton = this.calendarPopup.locator('button.react-calendar__navigation__next-button').first();
  }

  /**
   * Find a specific day tile inside the calendar using its aria-label (e.g., "December 15, 2026").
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
