// tests/PageObject/PageObjectTrainByName.js

class PageObjectTrainByName {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;

    // Feature tile on /trains
    this.trainByNameTile = page.locator('a[href="/trains/name-number"]').first();

    // Search page (/trains/name-number)
    this.trainSearchInput = page.locator('input[data-testid="autocompleter-input"]');
    this.suggestionTitle = page.locator('div.flex.pb-15 p.body-md');

    // Train route details page (/trains/<trainNo>)
    this.routeHeading = page.locator('h1').first();
    this.runsOnSection = page.locator('div.runs-on').first();
    this.scheduleTable = page.locator('table.schedule-table');
    this.scheduleRows = page.locator('table.schedule-table tbody tr');
  }
}

module.exports = { PageObjectTrainByName };
