/**
 * PageObjectTrainByName stores all UI locators for searching a train by its name or 5-digit number.
 */
class PageObjectTrainByName {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.trainsHomeUrl = 'https://www.ixigo.com/trains';
    this.nameNumberUrl = 'https://www.ixigo.com/trains/name-number';

    // Feature tile on ixigo Trains home page
    this.trainByNameTile = page.locator('a[href="/trains/name-number"]').first();

    // Train by Name/No. search page
    this.searchInput = page.locator('input[placeholder="Search trains by name or number"]');
    this.popularTrainsHeading = page.getByText('Popular Trains', { exact: false }).first();
    this.suggestionRows = page.locator('hr.mx-10 + div p.body-md');

    // Train details / schedule page (/trains/<trainNumber>)
    this.trainRouteHeading = page.getByText(/Train Route/i).first();
    this.runningDaysLabel = page.getByText(/Runs on:/i).first();
    this.runningDaysRow = page.getByText(/Running Days/i).first();
    this.scheduleHeading = page.getByText(/Train Schedule & Time Table/i).first();
    this.scheduleHeaderCode = page.getByText('Stn Code', { exact: false }).first();
    this.scheduleHeaderArrives = page.getByText('Arrives', { exact: false }).first();
    this.scheduleHeaderDeparts = page.getByText('Departs', { exact: false }).first();
  }

  /**
   * Returns train suggestion items matching the given text or pattern.
   * @param {string | RegExp} matchText
   * @returns {import('@playwright/test').Locator}
   */
  getSuggestionByText(matchText) {
    return this.suggestionRows.filter({ hasText: matchText });
  }
}

module.exports = { PageObjectTrainByName };
