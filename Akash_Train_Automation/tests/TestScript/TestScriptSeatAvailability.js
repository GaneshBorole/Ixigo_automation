// Playwright test suite for Seat Availability & Fare checks (reads data paths from SeatAvailability.feature)
const { test, expect } = require('@playwright/test');
const { PageActionSeatAvailability } = require('../PageAction/PageActionSeatAvailability');
const { readExcelData, readJsonData, getDataPathsFromFeature } = require('../Utils/dataReader');

// Get Excel and JSON paths from SeatAvailability.feature so changing paths never requires editing JS code
const { excelPath, sheetName, jsonPath } = getDataPathsFromFeature('SeatAvailability.feature');
const excelClassRows = readExcelData(excelPath, sheetName);
const jsonData = readJsonData(jsonPath);

test.describe('TC_SeatAvail_05 (REQ_Train_05) - Seat Availability Check', () => {
  /** @type {PageActionSeatAvailability} */
  let seatAvail;

  // Before each test case: create PageActionSeatAvailability for the fresh browser tab
  test.beforeEach(async ({ page }) => {
    seatAvail = new PageActionSeatAvailability(page);
  });

  test('TC_01: Validate that Seat Availability page opens from the feature tile', async ({ page }) => {
    await seatAvail.openViaFeatureTile();
    await expect(page).toHaveURL(/\/trains\/train-seat-availability/i);
    await expect(seatAvail.seatAvailPage.pageHeading).toBeVisible();
  });

  for (const row of excelClassRows) {
    test(`${row.tcId}: Validate ${row.description} (Excel)`, async () => {
      await seatAvail.openSeatAvailabilityPage();
      await seatAvail.searchAvailability(
        row.fromQuery,
        new RegExp(row.fromMatch, 'i'),
        row.toQuery,
        new RegExp(row.toMatch, 'i')
      );
      const count = await seatAvail.seatAvailPage.getClassCards(row.classCode).count();
      expect(count).toBeGreaterThan(0);
    });
  }

  test('TC_06: Validate that fare is shown with the availability (JSON)', async () => {
    await seatAvail.openSeatAvailabilityPage();
    await seatAvail.searchFromJsonConfig(jsonPath);
    const cardTexts = await seatAvail.getAvailabilityCardTexts();
    expect(cardTexts.some((text) => /₹\s*\d+/.test(text))).toBeTruthy();
  });

  test('TC_07: Validate that availability is shown in a proper status format (JSON)', async () => {
    await seatAvail.openSeatAvailabilityPage();
    await seatAvail.searchFromJsonConfig(jsonPath);
    const cardTexts = await seatAvail.getAvailabilityCardTexts();
    expect(
      cardTexts.some((text) =>
        /(AVL\s*\d+|WL\s*\d+|RAC\s*\d+|Available|Regret|Not Available|Train Cancelled)/i.test(text)
      )
    ).toBeTruthy();
  });

  test('TC_08: Validate that availability updates when the class is changed (JSON)', async () => {
    await seatAvail.openSeatAvailabilityPage();
    const data = await seatAvail.searchFromJsonConfig(jsonPath);
    const { beforeClass, afterClass } = await seatAvail.changeClassAndVerify(
      data.classChange.initialClass,
      data.classChange.updatedClass
    );
    expect(beforeClass).toMatch(new RegExp(`^${data.classChange.initialClass}\\b`, 'i'));
    expect(afterClass).toMatch(new RegExp(`^${data.classChange.updatedClass}\\b`, 'i'));
    expect(afterClass).not.toBe(beforeClass);
  });

  test('TC_09: Validate that the swap button works on the Seat Availability page (JSON)', async () => {
    await seatAvail.openSeatAvailabilityPage();
    const { swapRoute } = jsonData;
    await seatAvail.trainActions.selectFromStation(
      swapRoute.fromQuery,
      new RegExp(swapRoute.fromMatch, 'i')
    );
    await seatAvail.trainActions.selectToStation(
      swapRoute.toQuery,
      new RegExp(swapRoute.toMatch, 'i')
    );

    const before = await seatAvail.trainActions.getStationValues();
    await seatAvail.trainActions.swapStations();
    const after = await seatAvail.trainActions.getStationValues();

    expect(after.from).toBe(before.to);
    expect(after.to).toBe(before.from);
  });
});
