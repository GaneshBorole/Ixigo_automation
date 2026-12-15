// tests/TestScripts/TestScriptSeatAvail.js
const fs = require('fs');
const path = require('path');
const { test, expect } = require('@playwright/test');
const { PageActionSeatAvail } = require('../PageAction/PageActionSeatAvail');

const data = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, '../../testdata/seatAvailTestData.json'), 'utf-8')
);

const AVAILABILITY_STATUS_REGEX = /(AVL|RAC|WL|PQWL|RLWL|GNWL|TQWL|Available|Not Available|Regret|Train Departed)/i;

test.describe('TC_SeatAvail_05 (REQ_Train_05) - Seat Availability Verification', () => {
  /** @type {PageActionSeatAvail} */
  let seatAction;

  test.beforeEach(async ({ page }) => {
    seatAction = new PageActionSeatAvail(page);
    await seatAction.navigateToSeatAvailPage();
  });

  // 1. Seat Availability page opens from the feature tile
  test('TC_01: Seat Availability page opens from feature tile', async ({ page }) => {
    await seatAction.openTrainsAndClickSeatAvailTile();
    await expect(page).toHaveURL(/\/trains\/train-seat-availability/);
    await expect(seatAction.pageObj.originInput).toBeVisible();
    await expect(seatAction.pageObj.destinationInput).toBeVisible();
  });

  // 2. User can check availability for Sleeper class
  test('TC_02: Check seat availability for Sleeper class', async () => {
    await seatAction.searchSeatAvailability(data.route.origin, data.route.destination);
    const slCard = await seatAction.selectClassCard(data.classes.sleeper);
    await expect(slCard).toBeVisible();
    await expect(seatAction.pageObj.bookButtons.first()).toBeVisible();
  });

  // 3. User can check availability for AC 3 Tier class
  test('TC_03: Check seat availability for AC 3 Tier class', async () => {
    await seatAction.searchSeatAvailability(data.route.origin, data.route.destination);
    const card3A = await seatAction.selectClassCard(data.classes.ac3Tier);
    await expect(card3A).toBeVisible();
    await expect(seatAction.pageObj.bookButtons.first()).toBeVisible();
  });

  // 4. User can check availability for Chair Car class
  test('TC_04: Check seat availability for Chair Car class', async () => {
    await seatAction.searchSeatAvailability(data.route.origin, data.route.destination);
    const cardCC = await seatAction.selectClassCard(data.classes.chairCar);
    await expect(cardCC).toBeVisible();
    await expect(seatAction.pageObj.bookButtons.first()).toBeVisible();
  });

  // 5. User can check availability for AC 2 Tier class
  test('TC_05: Check seat availability for AC 2 Tier class', async () => {
    await seatAction.searchSeatAvailability(data.route.origin, data.route.destination);
    const card2A = await seatAction.selectClassCard(data.classes.ac2Tier);
    await expect(card2A).toBeVisible();
    await expect(seatAction.pageObj.bookButtons.first()).toBeVisible();
  });

  // 6. Fare is shown with the availability
  test('TC_06: Fare is shown with the availability', async () => {
    await seatAction.searchSeatAvailability(data.route.origin, data.route.destination);
    const fareCard = seatAction.pageObj.getClassCardWithFare(data.classes.sleeper).first();
    await expect(fareCard).toBeVisible();
    await expect(fareCard).toContainText(/₹\s*\d+/);
  });

  // 7. Availability is shown in a proper status format
  test('TC_07: Availability is shown in a proper status format', async () => {
    await seatAction.searchSeatAvailability(data.route.origin, data.route.destination);
    const slCard = seatAction.pageObj.getClassCard(data.classes.sleeper).first();
    await expect(slCard).toBeVisible();
    await expect(slCard).toContainText(AVAILABILITY_STATUS_REGEX);
  });

  // 8. Availability updates when the class is changed
  test('TC_08: Availability updates when the class is changed', async () => {
    await seatAction.searchSeatAvailability(data.route.origin, data.route.destination);

    const slCard = await seatAction.selectClassCard(data.classes.sleeper);
    const slDrawerText = await seatAction.getSelectedDrawerText();

    const card3A = await seatAction.selectClassCard(data.classes.ac3Tier);
    await expect(slCard).not.toHaveClass(/_selected_/);
    await expect(card3A).toHaveClass(/_selected_/);

    const drawer3AText = await seatAction.getSelectedDrawerText();
    expect(drawer3AText).not.toBe(slDrawerText);
  });

  // 9. (Negative) Availability is not checked when origin and destination are empty
  test('TC_09: Availability is not checked when origin and destination are empty', async ({ page }) => {
    await seatAction.submitEmptySearch();
    await expect(page).toHaveURL(/\/trains\/train-seat-availability$/);
    await expect(seatAction.pageObj.getValidationMessage(data.negative.emptyOriginError)).toBeVisible();
  });

  // 10. (Negative) Same origin and destination station is not allowed
  test('TC_10: Same origin and destination station is rejected', async ({ page }) => {
    await seatAction.submitSameOriginAndDestination(data.negative.sameStation);
    await expect(page).toHaveURL(/\/trains\/train-seat-availability$/);
    await expect(seatAction.pageObj.getValidationMessage(data.negative.sameStationError)).toBeVisible();
  });
});
