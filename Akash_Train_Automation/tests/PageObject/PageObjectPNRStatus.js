/**
 * PageObjectPNRStatus stores all UI locators for the PNR Status feature (tile, input box, button, errors).
 */
class PageObjectPNRStatus {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.trainsHomeUrl = 'https://www.ixigo.com/trains';
    this.pnrStatusUrl = 'https://www.ixigo.com/trains/pnr-status';

    // Feature tile on ixigo Trains home page
    this.pnrStatusTile = page.locator('a[href="/trains/pnr-status"]').first();

    // PNR Status search page
    this.pageHeading = page.getByRole('heading', { name: /^PNR Status$/i }).first();
    this.pnrInput = page.locator('input[placeholder="Enter your 10 digit PNR number"]');
    this.checkPnrButton = page.getByRole('button', { name: /Check PNR Status/i }).first();
    this.emptyPnrError = page.getByText(/Please enter a valid PNR number/i).first();

    // PNR result page (/trains/pnr-status/<pnr>)
    this.mainContent = page.locator('body');
    this.notFoundError = page.getByText(/PNR Not Found/i).first();
  }
}

module.exports = { PageObjectPNRStatus };
