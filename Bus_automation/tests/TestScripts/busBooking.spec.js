// tests/TestScript/busBooking.spec.js
const { test, expect } = require('@playwright/test');
const { BaseClass } = require('../BaseLibrary/baseclass.js');
const { BusBookingPageAction } = require('../PageAction/busBookingPageAction.js');

const bookingJson = BaseClass.readJsonData('busBookingData.json');
const bookingRows = BaseClass.readExcelData('busBookingData.xlsx', 'BusBooking');
const tcData = Object.fromEntries(bookingRows.map((row) => [row.testCaseId, row]));

test.describe(`${bookingJson.suite} - Seat Selection, Points, Passenger & Ticket Flow (${bookingJson.requirement})`, () => {
  /** @type {BusBookingPageAction} */
  let bookingAction;

  test.beforeEach(() => {
    test.setTimeout(90000);
  });

  test('TC_01: Validate that Select Seats opens the seat layout', async ({ page }) => {
    bookingAction = new BusBookingPageAction(page);
    const { sourceCity, destinationCity } = tcData.TC_01;
    await bookingAction.openBusResultsPage(sourceCity, destinationCity);

    await bookingAction.openSeatLayoutOnFirstAvailableBus();
    await expect(bookingAction.bookingPage.seatLayoutDetails).toBeVisible();
    expect(await bookingAction.bookingPage.availableSeats.count()).toBeGreaterThan(0);
  });

  test('TC_02: Validate that an available seat can be selected', async ({ page }) => {
    bookingAction = new BusBookingPageAction(page);
    const { sourceCity, destinationCity } = tcData.TC_02;
    await bookingAction.openBusResultsPage(sourceCity, destinationCity);

    await bookingAction.openSeatLayoutOnFirstAvailableBus();
    const seatPriceText = await bookingAction.selectFirstAvailableSeat();

    expect(seatPriceText).toMatch(/₹\s*\d+/);
    await expect(bookingAction.bookingPage.seatDrawer).toContainText(/1\s*Seat\(s\)/i);
  });

  test('TC_03: Validate that a booked or unavailable seat cannot be selected', async ({ page }) => {
    bookingAction = new BusBookingPageAction(page);
    const { sourceCity, destinationCity } = tcData.TC_03;
    await bookingAction.openBusResultsPage(sourceCity, destinationCity);

    const foundBooked = await bookingAction.openSeatLayoutWithBookedSeats();
    expect(foundBooked).toBeTruthy();

    const bookedSeat = bookingAction.bookingPage.bookedSeats.first();
    await expect(bookedSeat).toBeVisible();
    await expect(bookedSeat).toHaveCSS('cursor', 'default');

    await bookedSeat.click({ force: true });
    await expect(bookingAction.bookingPage.proceedButton).toHaveCount(0);
  });

  test('TC_04: Validate that the selected seat is reflected in the booking summary', async ({ page }) => {
    bookingAction = new BusBookingPageAction(page);
    const { sourceCity, destinationCity } = tcData.TC_04;
    await bookingAction.openBusResultsPage(sourceCity, destinationCity);

    await bookingAction.openSeatLayoutOnFirstAvailableBus();
    const seatPriceText = await bookingAction.selectFirstAvailableSeat();

    await expect(bookingAction.bookingPage.seatDrawer).toContainText(seatPriceText);
    await expect(bookingAction.bookingPage.seatDrawer).toContainText(/Seat\(s\)/i);
    await expect(bookingAction.bookingPage.proceedButton).toBeVisible();
  });

  test('TC_05: Validate that a boarding point can be selected', async ({ page }) => {
    bookingAction = new BusBookingPageAction(page);
    const { sourceCity, destinationCity } = tcData.TC_05;
    await bookingAction.openBusResultsPage(sourceCity, destinationCity);

    await bookingAction.openSeatLayoutOnFirstAvailableBus();
    await bookingAction.selectFirstAvailableSeat();
    await bookingAction.selectFirstBoardingPoint();
  });

  test('TC_06: Validate that a dropping point can be selected', async ({ page }) => {
    bookingAction = new BusBookingPageAction(page);
    const { sourceCity, destinationCity } = tcData.TC_06;
    await bookingAction.openBusResultsPage(sourceCity, destinationCity);

    await bookingAction.openSeatLayoutOnFirstAvailableBus();
    await bookingAction.selectFirstAvailableSeat();
    await bookingAction.selectFirstBoardingPoint();
    await bookingAction.selectFirstDroppingPoint();

    await expect(bookingAction.bookingPage.proceedButton).toBeEnabled();
  });

  test('TC_07: Validate that the user can continue after entering valid passenger details', async ({ page }) => {
    bookingAction = new BusBookingPageAction(page);
    const { sourceCity, destinationCity, mobile, email, name, age, gender } = tcData.TC_07;
    await bookingAction.openBusResultsPage(sourceCity, destinationCity);

    await bookingAction.openSeatLayoutOnFirstAvailableBus();
    await bookingAction.proceedToPassengerInfo();

    const ssoGateVisible = await bookingAction.isSsoGateVisible(3000);
    test.skip(
      ssoGateVisible,
      'Blocked by Ixigo SSO login gate (#sso-frame OTP + Cloudflare Turnstile) required before payment.'
    );

    await bookingAction.fillPassengerDetails({ mobile, email, name, age, gender });
    await expect(bookingAction.bookingPage.mobileInput).toHaveValue(String(mobile));
    await expect(bookingAction.bookingPage.emailInput).toHaveValue(String(email));
    await expect(bookingAction.bookingPage.nameInput).toHaveValue(String(name));

    await bookingAction.clickContinueToPay();
    await expect(page).not.toHaveURL(/\/buses\/passengerinfo/, { timeout: 15000 });
  });

  test('TC_08: Validate that invalid or empty passenger details block continuation', async ({ page }) => {
    bookingAction = new BusBookingPageAction(page);
    const { sourceCity, destinationCity, mobile, email, name, age, gender } = tcData.TC_08;
    await bookingAction.openBusResultsPage(sourceCity, destinationCity);

    await bookingAction.openSeatLayoutOnFirstAvailableBus();
    await bookingAction.proceedToPassengerInfo();

    await bookingAction.fillPassengerDetails({ mobile, email, name, age, gender });
    await bookingAction.clickContinueToPay();
    await page.waitForTimeout(1000);

    const ssoOpened = await bookingAction.bookingPage.ssoLightbox.isVisible().catch(() => false);
    expect(ssoOpened).toBeFalsy();
    await expect(page).toHaveURL(new RegExp(bookingJson.urls.passengerInfoRegex));
    await expect(bookingAction.bookingPage.continueToPayButton).toBeVisible();
  });

  test('TC_09: Validate that Trip Details and Fare Details summary are displayed', async ({ page }) => {
    bookingAction = new BusBookingPageAction(page);
    const { sourceCity, destinationCity } = tcData.TC_09;
    await bookingAction.openBusResultsPage(sourceCity, destinationCity);

    await bookingAction.openSeatLayoutOnFirstAvailableBus();
    await bookingAction.proceedToPassengerInfo();
    await bookingAction.dismissSsoLightboxIfPresent();

    await expect(page.getByText(bookingJson.summaryLabels.tripDetails, { exact: true })).toBeVisible();
    await expect(page.getByText(bookingJson.summaryLabels.fareDetails, { exact: true })).toBeVisible();
    await expect(page.getByText(bookingJson.summaryLabels.totalAmount, { exact: true })).toBeVisible();
    await expect(bookingAction.bookingPage.continueToPayButton).toBeVisible();
  });

  test('TC_10: Validate that Track Ticket access is available', async ({ page }) => {
    bookingAction = new BusBookingPageAction(page);
    await bookingAction.searchAction.openBusSearchPage();

    await expect(bookingAction.bookingPage.trackTicketLink).toBeVisible();
    await expect(bookingAction.bookingPage.trackTicketLink).toContainText('Track Ticket');
    await bookingAction.bookingPage.trackTicketLink.click();
    await expect(page).toHaveURL(/\/buses/);
  });
});
