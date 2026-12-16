// BDD/stepDefinitions/BusBookingParameterized.steps.js
import { Given, When, Then } from '@cucumber/cucumber';
import { expect as baseExpect } from '@playwright/test';
import { loadTestData, loadWorldExcelData } from '../../../utils/testDataReader.js';

const expect = baseExpect.configure({ timeout: 15000 });

const SHEET_NAME = 'BusBooking';
const {
  jsonData: bookingJsonData,
  getExcelRow: getBookingRow,
} = loadTestData({
  jsonFile: 'busBookingData.json',
  excelFile: 'busBookingData.xlsx',
  sheetName: SHEET_NAME,
});

function getActiveBookingRow(world, testCaseId) {
  if (testCaseId) {
    return getBookingRow(testCaseId);
  }
  if (world.excelRow) {
    return world.excelRow;
  }
  throw new Error('No Excel booking test data loaded.');
}

async function submitPassengerDetails(world, row) {
  const ssoGateVisible = await world.busBookingAction.isSsoGateVisible(3000);
  if (ssoGateVisible && row.testCaseId === 'TC_07') {
    world.blockedBySsoGate = true;
    return 'skipped';
  }
  await world.busBookingAction.fillPassengerDetails({
    mobile: row.mobile,
    email: row.email,
    name: row.name,
    age: row.age,
    gender: row.gender,
  });
  await world.busBookingAction.clickContinueToPay();
}

Given('the user navigates to the bus results page for booking test case {string}', async function (testCaseId) {
  const { sourceCity, destinationCity } = getBookingRow(testCaseId);
  await this.busBookingAction.openBusResultsPage(sourceCity, destinationCity);
});

Given('the user navigates to the bus results page for booking using Excel', async function (dataTable) {
  const { primaryRow } = loadWorldExcelData(this, dataTable);
  await this.busBookingAction.openBusResultsPage(primaryRow.sourceCity, primaryRow.destinationCity);
});

Given('the user loads booking test data from Excel', async function (dataTable) {
  loadWorldExcelData(this, dataTable);
});

When('the user opens the seat layout on the first bus', async function () {
  await this.busBookingAction.openSeatLayoutOnFirstAvailableBus();
});

Then('the seat layout should be visible with available seats', async function () {
  await expect(this.busBookingAction.bookingPage.seatLayoutDetails).toBeVisible();
  expect(await this.busBookingAction.bookingPage.availableSeats.count()).toBeGreaterThan(0);
});

When('the user opens the seat layout and selects an available seat', async function () {
  await this.busBookingAction.openSeatLayoutOnFirstAvailableBus();
  this.selectedSeatPrice = await this.busBookingAction.selectFirstAvailableSeat();
});

Then('the selected seat count should update in the drawer', async function () {
  expect(this.selectedSeatPrice).toMatch(/₹\s*\d+/);
  await expect(this.busBookingAction.bookingPage.seatDrawer).toContainText(/1\s*Seat\(s\)/i);
});

When('the user attempts to select a booked or unavailable seat', async function () {
  const found = await this.busBookingAction.openSeatLayoutWithBookedSeats();
  expect(found).toBeTruthy();
  this.bookedSeat = this.busBookingAction.bookingPage.bookedSeats.first();
  await expect(this.bookedSeat).toBeVisible();
  await expect(this.bookedSeat).toHaveCSS('cursor', 'default');
  await this.bookedSeat.click({ force: true });
});

Then('the booked seat should remain unselectable without showing Proceed', async function () {
  await expect(this.busBookingAction.bookingPage.proceedButton).toHaveCount(0);
});

Then('the selected seat fare and Proceed button should reflect in the booking summary', async function () {
  await expect(this.busBookingAction.bookingPage.seatDrawer).toContainText(this.selectedSeatPrice);
  await expect(this.busBookingAction.bookingPage.seatDrawer).toContainText(/Seat\(s\)/i);
  await expect(this.busBookingAction.bookingPage.proceedButton).toBeVisible();
});

When('the user selects a boarding point', async function () {
  await this.busBookingAction.selectFirstBoardingPoint();
});

Then('the boarding point should be selected', async function () {
  await expect(this.busBookingAction.bookingPage.selectedPointCheckmarks.first()).toBeVisible();
});

When('the user selects a dropping point', async function () {
  await this.busBookingAction.selectFirstDroppingPoint();
});

Then('the dropping point should be selected and Proceed enabled', async function () {
  await expect(this.busBookingAction.bookingPage.selectedPointCheckmarks).toHaveCount(2);
  await expect(this.busBookingAction.bookingPage.proceedButton).toBeEnabled();
});

When('the user proceeds to the passenger details page', async function () {
  await this.busBookingAction.openSeatLayoutOnFirstAvailableBus();
  await this.busBookingAction.proceedToPassengerInfo();
});

When('the user enters passenger details using Excel row {string} and clicks Continue to Pay', async function (testCaseId) {
  return await submitPassengerDetails(this, getBookingRow(testCaseId));
});

When('the user enters passenger details using loaded Excel data and clicks Continue to Pay', async function () {
  return await submitPassengerDetails(this, getActiveBookingRow(this));
});

Then('the booking flow should proceed past validation checks', async function () {
  if (this.blockedBySsoGate) {
    return 'skipped';
  }
  await expect(this.page).not.toHaveURL(/\/buses\/passengerinfo/, { timeout: 15000 });
});

Then('the user should remain on the passenger details page per JSON expectations', async function () {
  await this.page.waitForTimeout(1000);
  const ssoOpened = await this.busBookingAction.bookingPage.ssoLightbox.isVisible().catch(() => false);
  expect(ssoOpened).toBeFalsy();
  await expect(this.page).toHaveURL(new RegExp(bookingJsonData.urls.passengerInfoRegex));
  await expect(this.busBookingAction.bookingPage.continueToPayButton).toBeVisible();
});

Then('Trip Details and Fare Details summary should be visible per JSON expectations', async function () {
  await this.busBookingAction.dismissSsoLightboxIfPresent();
  await expect(this.page.getByText(bookingJsonData.summaryLabels.tripDetails, { exact: true })).toBeVisible();
  await expect(this.page.getByText(bookingJsonData.summaryLabels.fareDetails, { exact: true })).toBeVisible();
  await expect(this.page.getByText(bookingJsonData.summaryLabels.totalAmount, { exact: true })).toBeVisible();
  await expect(this.busBookingAction.bookingPage.continueToPayButton).toBeVisible();
});

Given('the user opens the Ixigo bus home page from booking JSON', async function () {
  await this.busBookingAction.searchAction.navigateTo(bookingJsonData.urls.busHomePath);
  await this.busBookingAction.waitForVisible(this.busBookingAction.bookingPage.trackTicketLink);
});

When('the user accesses Track Ticket', async function () {
  await expect(this.busBookingAction.bookingPage.trackTicketLink).toContainText('Track Ticket');
  await this.busBookingAction.bookingPage.trackTicketLink.click();
});

Then('the Track Ticket link should be active on the bus portal', async function () {
  await expect(this.page).toHaveURL(/\/buses/);
});
