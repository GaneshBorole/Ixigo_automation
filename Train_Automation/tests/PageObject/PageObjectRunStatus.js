// tests/PageObject/PageObjectRunStatus.js

class PageObjectRunStatus {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;

    // Feature tile on /trains
    this.runStatusFeatureTile = page.locator('a[href="/trains/train-running-status"]').first();

    // Search form (/trains/train-running-status)
    this.trainInput = page.locator('input[data-testid="autocompleter-input"]');
    this.suggestionTitle = page.locator('div.flex.pb-10 p.body-md');
    this.checkLiveStatusButton = page.getByTestId('book-train-tickets');

    // Results page (/trains/<trainNo>/running-status)
    this.dateItems = page.locator('div.date-list-cntr div.date-item');
    this.selectedDateItem = page.locator('div.date-list-cntr div.date-item.selected');
    this.delayBanner = page.locator('div.overall-delay');
    this.lastUpdatedText = page.locator('div.sync-text-cntr > div.sync-text');
    this.refreshButton = page.locator('div.sync-text-cntr > div.action-button');
    this.appDownloadPopup = page.locator('div.c-app-dwnld-popup');
    this.routeRows = page.locator('table.status-list-cntr tbody.running-status-rows tr.status-row');
  }
}

module.exports = { PageObjectRunStatus };