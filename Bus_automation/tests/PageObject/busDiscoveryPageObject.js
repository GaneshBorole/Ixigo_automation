// tests/PageObject/busDiscoveryPageObject.js
class BusDiscoveryPageObject {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;

    // Clear All
    this.clearAllButton = page.locator('#seat-filter-clear-all button.clear-btn');

    // Departure Time filters
    this.departureSection = page.locator('#seat-filter-departure-list');
    this.departureButtons = page.locator('#seat-filter-departure-list a.btn');

    // Popular Filters card (Boarding Points, Dropping Points, Operators)
    this.popularFiltersCard = page.locator('.popular-filters-card').first();
    this.popularTabs = this.popularFiltersCard.locator('.popular-filters-tabs .tabs-actions a');
    this.popularFilterPills = this.popularFiltersCard.locator('a.popular-filter-btn');

    // Collapsible filter sections in left sidebar
    this.sidebarCollapsibleHeaders = page.locator('.filter-container .collapsible-header');
    this.sidebarSearchInputs = page.locator('.filter-container input[type="text"], .filter-container input[type="search"]');

    // Results area
    this.resultsCountBanner = page.getByText(/Showing \d+ Buses on this route/i);
    this.busCards = page.locator('[id^="service-card-body-"]');
    this.busCardDepartureTimes = page.locator('[id^="service-card-body-"] .departure-time');
    // Filtering can leave removed cards in the DOM while hiding them; only
    // inspect operators on cards currently shown to the user.
    this.busCardOperators = page.locator('[id^="service-card-body-"]:not(:has(.ad-chip)):visible .operator-identity .title');
    this.selectSeatsButtons = page.getByRole('button', { name: 'Select Seats' });
  }

  departureFilterButton(slotLabel) {
    const escaped = slotLabel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return this.departureButtons.filter({ hasText: new RegExp(`^${escaped}$`, 'i') });
  }

  popularTab(tabName) {
    const escaped = tabName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return this.popularTabs.filter({ hasText: new RegExp(`^${escaped}$`, 'i') });
  }

  sidebarCollapsibleHeader(sectionName) {
    return this.sidebarCollapsibleHeaders.filter({ hasText: sectionName }).first();
  }
}

module.exports = { BusDiscoveryPageObject };
