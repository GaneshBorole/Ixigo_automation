// tests/PageObject/PageObjectSeatAvail.js

class PageObjectSeatAvail {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;

    // Feature tile on /trains
    this.seatAvailFeatureTile = page.locator('a[href="/trains/train-seat-availability"]').first();

    // Search form (/trains/train-seat-availability)
    this.originInput = page.locator('[data-testid="search-form-origin"] [data-testid="autocompleter-input"]');
    this.destinationInput = page.locator('[data-testid="search-form-destination"] [data-testid="autocompleter-input"]');
    this.suggestionItems = page.locator('[role="listitem"]');
    this.tomorrowOption = page.getByTestId('tomorrow');
    this.checkAvailabilityButton = page.getByTestId('book-train-tickets');

    // Results page (/trains/search-pwa/...)
    this.notNowButton = page.locator('#portal-root button', { hasText: /Not now/i });
    this.availCards = page.locator('[class*="_avail-card_"]');
    this.bookButtons = page.locator('button', { hasText: /^Book/i });
  }

  getClassCard(classCode) {
    return this.availCards.filter({ hasText: new RegExp(`^${classCode}\\b`) });
  }

  getClassCardWithFare(classCode) {
    return this.availCards.filter({ hasText: new RegExp(`^${classCode}\\b[\\s\\S]*₹\\s*\\d+`) });
  }

  getValidationMessage(message) {
    return this.page.locator(`text=${message}`).first();
  }
}

module.exports = { PageObjectSeatAvail };
