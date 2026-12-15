// tests/PageObject/busBookingPageObject.js
class BusBookingPageObject {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;

    // Header & Track Ticket
    this.trackTicketLink = page.locator('#track-link');

    // Results cards & seat drawer
    this.resultsCountBanner = page.getByText(/Showing \d+ Buses on this route/i);
    this.busCards = page.locator('[id^="service-card-body-"]:visible');
    this.firstSelectSeatsButton = this.busCards.getByRole('button', { name: 'Select Seats' }).first();
    this.hideSeatsButton = page.getByRole('button', { name: 'Hide Seats' }).first();

    // Expanded seat layout drawer
    this.seatDrawer = page.locator('.row.card-footer.bus-info:visible').first();
    this.seatLayoutDetails = this.seatDrawer.locator('#seat-layout-details').first();
    this.availableSeats = this.seatDrawer.locator('#seat-layout-details button.seat-button').filter({ hasText: '₹' });
    this.bookedSeats = this.seatDrawer.locator('#seat-layout-details button.seat:not(.seat-button)');

    // Boarding & Dropping points inside seat drawer
    this.boardingPointsTab = this.seatDrawer.getByText('Boarding Points', { exact: true }).first();
    this.droppingPointsTab = this.seatDrawer.getByText('Dropping Points', { exact: true }).first();
    this.placeRows = this.seatDrawer.locator('#place-container [id^="place-"]');
    this.selectedPointCheckmarks = this.seatDrawer.locator('.bnd-tab-label svg.text-primary-500');
    this.pointRadios = this.seatDrawer.locator('input[type="radio"]');
    this.proceedButton = this.seatDrawer.getByRole('button', { name: /Proceed/i });

    // Passenger info page (/buses/passengerinfo)
    this.ssoLightbox = page.locator('.basicLightbox--visible');
    this.mobileInput = page.getByPlaceholder('Mobile Number');
    this.emailInput = page.getByPlaceholder('Email ID');
    this.nameInput = page.getByPlaceholder('Name');
    this.ageInput = page.getByPlaceholder('Age');
    this.continueToPayButton = page.locator('a.btn').filter({ hasText: /Continue to Pay/i });
    this.tripDetailsHeader = page.getByText('Trip Details', { exact: true });
    this.fareDetailsHeader = page.getByText('Fare Details', { exact: true });
    this.totalAmountLabel = page.getByText('Total Amount To Be Paid', { exact: true });
  }

  genderButton(gender) {
    const escaped = gender.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return this.page.locator('button.btn-gender').filter({ hasText: new RegExp(`^${escaped}$`, 'i') });
  }
}

module.exports = { BusBookingPageObject };
