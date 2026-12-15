/**
 * PageObjectSeatAvailability stores all UI locators for the Seat Availability page and results cards.
 */
class PageObjectSeatAvailability {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.trainsHomeUrl = 'https://www.ixigo.com/trains';
    this.seatAvailUrl = 'https://www.ixigo.com/trains/train-seat-availability';

    // Feature tile on ixigo Trains home page
    this.seatAvailabilityTile = page.locator('a[href="/trains/train-seat-availability"]').first();
    this.pageHeading = page.getByRole('heading', { name: /Check Seat Availability/i }).first();

    // Quick date option on search card
    this.dayAfterOption = page.locator('[data-testid="day-after-tomorrow"]').first();

    // Results page modal & availability cards
    this.notNowButton = page.getByRole('button', { name: /Not now/i }).first();
    this.availabilityCards = page.locator('div[class*="_avail-card"]');
    this.selectedClassCard = page.locator('div[class*="_avail-card"][class*="_selected_"]').first();
    this.expandedCalendarLink = page.getByText(/Check 2 Months Calendar/i).first();
  }

  /**
   * Returns availability cards for a specific train class code (e.g. SL, 3A, CC, 2A).
   * @param {string} classCode
   * @returns {import('@playwright/test').Locator}
   */
  getClassCards(classCode) {
    return this.availabilityCards.filter({ hasText: new RegExp(`^${classCode}\\b`, 'i') });
  }
}

module.exports = { PageObjectSeatAvailability };
