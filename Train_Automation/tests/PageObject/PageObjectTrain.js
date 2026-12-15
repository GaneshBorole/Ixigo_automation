// tests/PageObject/PageObjectTrain.js

class PageObjectTrain {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;

    // Departure Date field & quick options
    this.calendarContainer = page.getByTestId('search-form-calendar');
    this.calendarInputElements = page.locator('[data-testid="search-form-calendar"] input');
    this.dateRow = page.getByTestId('calendar');
    this.dateValue = page.locator('[data-testid="calendar"] > span');
    this.tomorrowOption = page.getByTestId('tomorrow');
    this.dayAfterOption = page.getByTestId('day-after-tomorrow');

    // React-Calendar popup locators
    this.calendarPopup = page.locator('.react-calendar');
    this.prevMonthButton = page.locator('.react-calendar__navigation__prev-button');
    this.nextMonthButton = page.locator('.react-calendar__navigation__next-button');
    this.bookingLimitFooter = page.locator('p', { hasText: 'Booking open for travel upto' });
    this.disabledTiles = page.locator('.react-calendar button.react-calendar__tile[disabled]');

    // Origin, Destination & Search locators
    this.originInput = page.locator('[data-testid="search-form-origin"] [data-testid="autocompleter-input"]');
    this.destinationInput = page.locator('[data-testid="search-form-destination"] [data-testid="autocompleter-input"]');
    this.suggestionItems = page.locator('[role="listitem"]');
    this.searchButton = page.getByTestId('book-train-tickets');
  }

  getDayTileByAriaLabel(ariaLabel) {
    return this.calendarPopup
      .locator('button.react-calendar__tile:visible')
      .filter({ has: this.page.locator(`abbr[aria-label="${ariaLabel}"]`) });
  }
}

module.exports = { PageObjectTrain };