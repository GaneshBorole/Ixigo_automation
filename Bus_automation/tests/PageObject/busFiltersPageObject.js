// tests/PageObject/busFiltersPageObject.js
class BusFiltersPageObject {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;

    // Filter header & Clear All
    this.clearAllButton = page.locator('#seat-filter-clear-all button.clear-btn');

    // Bus Type filters
    this.busTypeSection = page.locator('#seat-filter-bus-type');
    this.busTypeButtons = page.locator('#seat-filter-bus-type a.btn');

    // Price / Fare Range slider
    this.minFareSlider = page.locator('.horizontal-slider .slider-thumb-0');
    this.maxFareSlider = page.locator('.horizontal-slider .slider-thumb-1');
    this.priceRangeValues = page.locator('.price-range-values');

    // Results area
    this.resultsCountBanner = page.getByText(/Showing \d+ Buses on this route/i);
    this.busCards = page.locator('[id^="service-card-body-"]');
    this.busCardTypes = page.locator('[id^="service-card-body-"] .bus-type-chip__text');
    this.busCardFares = page.locator('[id^="service-card-body-"] .fare');
    this.selectSeatsButtons = page.getByRole('button', { name: 'Select Seats' });
  }

  busTypeFilterButton(label) {
    const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return this.busTypeButtons.filter({ hasText: new RegExp(`^${escaped}$`, 'i') });
  }
}

module.exports = { BusFiltersPageObject };
