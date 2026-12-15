// tests/PageAction/busBookingPageAction.js
const { expect } = require('@playwright/test');
const { BaseClass } = require('../BaseLibrary/baseclass.js');
const { BusSearchPageAction } = require('./pageaction.js');
const { BusBookingPageObject } = require('../PageObject/busBookingPageObject.js');

class BusBookingPageAction extends BaseClass {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);
    this.searchAction = new BusSearchPageAction(page);
    this.bookingPage = new BusBookingPageObject(page);
  }

  async openBusResultsPage(sourceCity = 'Delhi', destinationCity = 'Jaipur') {
    await this.searchAction.openBusSearchPage();
    await this.searchAction.selectTomorrowOption();
    await this.searchAction.searchBuses(sourceCity, destinationCity);
    await expect(this.page).toHaveURL(/\/buses\/bus_search\//, { timeout: 30000 });
    await expect(this.bookingPage.resultsCountBanner).toBeVisible({ timeout: 30000 });
    await this.page.waitForTimeout(500);
  }

  async openSeatLayoutOnFirstAvailableBus() {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        await this.clickElement(this.bookingPage.firstSelectSeatsButton);
        await this.waitForVisible(this.bookingPage.hideSeatsButton, 15000);
        await this.waitForVisible(this.bookingPage.seatLayoutDetails, 15000);
        return;
      } catch (err) {
        if (attempt === 2) throw err;
        await this.page.waitForTimeout(500);
      }
    }
  }

  async openSeatLayoutWithBookedSeats() {
    const cardCount = Math.min(await this.bookingPage.busCards.count(), 6);
    for (let i = 0; i < cardCount; i++) {
      const card = this.bookingPage.busCards.nth(i);
      const selectBtn = card.getByRole('button', { name: 'Select Seats' });
      if (await selectBtn.isVisible().catch(() => false)) {
        await selectBtn.scrollIntoViewIfNeeded();
        await selectBtn.click();
        await this.waitForVisible(this.bookingPage.seatLayoutDetails, 15000);
        if ((await this.bookingPage.bookedSeats.count()) > 0) {
          return true;
        }
        const hideBtn = card.getByRole('button', { name: 'Hide Seats' });
        if (await hideBtn.isVisible().catch(() => false)) {
          await hideBtn.click();
          await this.bookingPage.seatLayoutDetails.waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {});
        }
      }
    }
    return false;
  }

  async selectFirstAvailableSeat() {
    const seat = this.bookingPage.availableSeats.first();
    await this.waitForVisible(seat, 15000);
    const seatPriceText = (await seat.innerText()).trim();
    await seat.click();
    await expect(this.bookingPage.seatDrawer).toContainText(/Seat\(s\)/i, { timeout: 10000 });
    return seatPriceText;
  }

  async selectFirstPlaceFromTab(tabLocator, expectedCheckmarkCount) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        await this.waitForVisible(tabLocator, 15000);
        await tabLocator.click({ timeout: 8000 });
        await this.page.waitForTimeout(300);
        const firstPlace = this.bookingPage.placeRows.first();
        await this.waitForVisible(firstPlace, 15000);
        await firstPlace.click({ timeout: 8000 });
        await expect(this.bookingPage.selectedPointCheckmarks.nth(expectedCheckmarkCount - 1)).toBeVisible({
          timeout: 10000,
        });
        return;
      } catch (err) {
        if (attempt === 2) throw err;
        await this.page.waitForTimeout(400);
      }
    }
  }

  async selectFirstBoardingPoint() {
    await this.selectFirstPlaceFromTab(this.bookingPage.boardingPointsTab, 1);
  }

  async selectFirstDroppingPoint() {
    await this.selectFirstPlaceFromTab(this.bookingPage.droppingPointsTab, 2);
  }

  async proceedToPassengerInfo() {
    await this.selectFirstAvailableSeat();
    await this.selectFirstBoardingPoint();
    await this.selectFirstDroppingPoint();
    await this.clickElement(this.bookingPage.proceedButton);
    await expect(this.page).toHaveURL(/\/buses\/passengerinfo/, { timeout: 30000 });
    await this.waitForVisible(this.bookingPage.mobileInput, 30000);
  }

  async isSsoGateVisible(timeout = 5000) {
    return await this.page
      .locator('.basicLightbox--visible, .abrs-backdrop')
      .first()
      .waitFor({ state: 'visible', timeout })
      .then(() => true)
      .catch(() => false);
  }

  async dismissSsoLightboxIfPresent() {
    await this.page.waitForTimeout(1500);
    if (await this.bookingPage.ssoLightbox.isVisible().catch(() => false)) {
      await this.page.keyboard.press('Escape');
      await expect(this.bookingPage.ssoLightbox).toBeHidden({ timeout: 5000 }).catch(() => {});
    }
  }

  async fillPassengerDetails({ mobile, email, name, age, gender }) {
    await this.dismissSsoLightboxIfPresent();
    if (mobile !== undefined) await this.bookingPage.mobileInput.fill(String(mobile));
    if (email !== undefined) await this.bookingPage.emailInput.fill(String(email));
    if (name !== undefined) await this.bookingPage.nameInput.fill(String(name));
    if (age !== undefined) await this.bookingPage.ageInput.fill(String(age));
    if (gender) {
      await this.bookingPage.genderButton(gender).click({ force: true });
    }
    const noCancelProtection = this.page.getByText("No, I don't want this").first();
    if (name && (await noCancelProtection.isVisible().catch(() => false))) {
      await noCancelProtection.click({ force: true });
    }
  }

  async clickContinueToPay() {
    await this.bookingPage.continueToPayButton.scrollIntoViewIfNeeded();
    await this.bookingPage.continueToPayButton.click({ force: true });
  }
}

module.exports = { BusBookingPageAction };
