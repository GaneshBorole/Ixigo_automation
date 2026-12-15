// tests/PageObject/pageobject.js
class BusSearchPageObject {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;

    // Search form fields
    this.sourceInput = page.getByPlaceholder('Leaving From');
    this.destinationInput = page.getByPlaceholder('Going To');
    this.swapButton = page.locator('#bi-direction');
    this.journeyDateInput = page.getByPlaceholder('Onward Journey Date');

    // Quick date buttons & Search button
    this.todayButton = page.getByRole('button', { name: 'Today', exact: true });
    this.tomorrowButton = page.getByRole('button', { name: 'Tomorrow', exact: true });
    this.searchButton = page.locator('a.btn-search');

    // Autocomplete dropdown & suggestions
    this.autoCompleteDropdown = page.locator('div.auto-complete-drop-down');
    this.suggestionItems = page.locator('ul.auto-complete-list li.auto-complete-list-item');

    // Validation messages
    this.originErrorMessage = page.getByText('Please enter your Origin City');
    this.destinationErrorMessage = page.getByText('Please enter your Destination City');

    // Calendar popup
    this.calendarPopup = page.locator('div.container.calendar');
    this.disabledCalendarDates = page.locator(
      'div.container.calendar a[role="button"][style*="pointer-events: none"]'
    );

    // Search results page indicators
    this.resultsCountBanner = page.getByText(/Showing \d+ Buses on this route/i);
    this.selectSeatsButtons = page.getByRole('button', { name: 'Select Seats' });
  }

  suggestionByCity(cityName) {
    return this.suggestionItems.filter({ hasText: cityName });
  }

  exactMainCitySuggestion(cityName) {
    return this.suggestionItems
      .filter({ hasText: cityName })
      .filter({ hasText: '(All boarding points)' });
  }

  calendarDateCell(day, month, year) {
    return this.page.locator(
      `div.container.calendar a[role="button"][data-date="${day}"][data-month="${month}"][data-year="${year}"]`
    );
  }
}

module.exports = { BusSearchPageObject };