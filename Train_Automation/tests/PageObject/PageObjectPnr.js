// tests/PageObject/PageObjectPnr.js

class PageObjectPnr {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;

    // Feature tile on /trains
    this.pnrFeatureTile = page.locator('a[href="/trains/pnr-status"]').first();

    // PNR Status search page (/trains/pnr-status)
    this.pnrInput = page.locator('#desktop-pnr-input');
    this.checkPnrButton = page.locator('button[type="submit"]', { hasText: 'Check PNR Status' });
    this.validationError = page.locator('form p.body-xs.text-critical');

    // PNR Results / Not Found page
    this.pnrNotFoundMessage = page.locator('p.body-lg.text-center.mt-4');
    this.retryButton = page.locator('button', { hasText: 'Retry' });
    this.journeyHeader = page.locator('h1, h2, [class*="pnr"]').first();
    this.passengerSection = page.locator('text=/Passenger|Current Status|Booking Status|CNF|WL|RAC/i');
  }
}

module.exports = { PageObjectPnr };