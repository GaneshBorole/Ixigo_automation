// tests/PageObject/busResultsPageObject.js
class BusResultsPageObject {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;

    // Sort controls bar
    this.sortContainer = page.locator('.sort-options-container');
    this.sortButtons = page.locator('.sort-options-container .sort-item a.btn');

    // Results & Bus cards
    this.resultsCountBanner = page.getByText(/Showing \d+ Buses on this route/i);
    this.allBusCards = page.locator('[id^="service-card-body-"]:visible');
    this.organicBusCards = page.locator('[id^="service-card-body-"]:not(:has(.ad-chip)):visible');

    // Card inner info locators (scoped or global)
    this.organicCardOperators = page.locator('[id^="service-card-body-"]:not(:has(.ad-chip)):visible .operator-identity .title');
    this.organicCardBusTypes = page.locator('[id^="service-card-body-"]:not(:has(.ad-chip)):visible .bus-type-chip__text');
    this.organicCardDepartureTimes = page.locator('[id^="service-card-body-"]:not(:has(.ad-chip)):visible .departure-time');
    this.organicCardArrivalTimes = page.locator('[id^="service-card-body-"]:not(:has(.ad-chip)):visible .arrival-time');
    this.organicCardDurations = page.locator('[id^="service-card-body-"]:not(:has(.ad-chip)):visible .travel-time');
    this.organicCardFares = page.locator('[id^="service-card-body-"]:not(:has(.ad-chip)):visible .fare');
    this.organicCardSeatInfos = page.locator('[id^="service-card-body-"]:not(:has(.ad-chip)):visible .seat-info');
    this.organicCardRatings = page.locator('[id^="service-card-body-"]:not(:has(.ad-chip)):visible .service-rating');

    // Bus details toggle button on first card
    this.firstBusDetailsButton = page.locator('[id^="service-operator-view-more-"]:visible').first();
  }

  sortButtonByLabel(label) {
    const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return this.sortButtons.filter({ hasText: new RegExp(`^${escaped}$`, 'i') });
  }
}

module.exports = { BusResultsPageObject };
