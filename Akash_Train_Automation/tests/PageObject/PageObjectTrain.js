/**
 * PageObjectTrain stores all UI locators (inputs, buttons, dropdowns) for the main Train Search page.
 * Keeping locators in one file means if a selector changes on ixigo, we only fix it here.
 */
class PageObjectTrain {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.url = 'https://www.ixigo.com/trains';

    // Search card wrapper containing origin, destination, date, and search button
    this.originDestinationWrapper = page.locator('#origin-destination-input');
    this.searchCard = page
      .locator('div.border-none.shadow-500')
      .filter({ has: this.originDestinationWrapper });

    // Origin (From)
    this.originContainer = page.locator('[data-testid="search-form-origin"]');
    this.originActiveIndicator = this.originContainer.locator('[data-testid="station-input"]');
    this.fromLabel = this.originContainer.locator('label', { hasText: 'From' });
    this.fromInput = this.originContainer.locator('input[placeholder="Enter Origin"]');

    // Destination (To)
    this.destinationContainer = page.locator('[data-testid="search-form-destination"]');
    this.destinationActiveIndicator = this.destinationContainer.locator('[data-testid="station-input"]');
    this.toLabel = this.destinationContainer.locator('label', { hasText: 'To' });
    this.toInput = this.destinationContainer.locator('input[placeholder="Enter Destination"]');

    // Swap button between From and To (verify exact attribute via Playwright codegen if needed)
    this.swapButton = this.originDestinationWrapper
      .locator('button, [role="button"], [data-testid*="swap"], [aria-label*="swap" i]')
      .first();

    // Departure Date
    this.departureDateContainer = page.locator('[data-testid="search-form-calendar"]');
    this.departureDateLabel = this.departureDateContainer.getByText('Departure Date');
    this.departureDateValue = page.locator('[data-testid="calendar"] span').first();

    // Search CTA
    this.searchButton = page.locator('[data-testid="book-train-tickets"]');

    // Autocomplete suggestion items scoped to the search card so header menus are excluded
    this.suggestionItems = this.searchCard.locator('div.z-20 [role="listitem"]');
    this.popularStationsHeading = this.searchCard.getByRole('heading', { name: /Popular Stations/i });

    // Validation / error feedback (verify exact selector against live error state if needed)
    this.errorBanner = page.locator('[role="alert"], [class*="error"], [class*="toast"]').first();
  }

  /**
   * Returns suggestion items matching the given text (case-insensitive).
   * @param {string | RegExp} matchText
   * @returns {import('@playwright/test').Locator}
   */
  getSuggestionByText(matchText) {
    return this.suggestionItems.filter({ hasText: matchText });
  }
}

module.exports = { PageObjectTrain };
