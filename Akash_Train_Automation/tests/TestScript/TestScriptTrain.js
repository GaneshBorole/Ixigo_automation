// Playwright test suite for Train Search (From/To stations, Swap button, and invalid input checks)
const { test, expect } = require('@playwright/test');
const { PageActionTrain } = require('../PageAction/PageActionTrain');

test.describe('TC_TrainSearch_01 (REQ_Train_01) - ixigo Train Search Functional Tests', () => {
  /** @type {PageActionTrain} */
  let trainActions;

  // Before each test case: create PageActionTrain and open https://www.ixigo.com/trains
  test.beforeEach(async ({ page }) => {
    trainActions = new PageActionTrain(page);
    await trainActions.openTrainSearchPage();
  });

  test('TC_01: Validate user can search trains with valid From and To stations', async ({ page }) => {
    await trainActions.searchTrains('New Delhi', /NDLS/i, 'Mumbai', /CSTM|CSMT|MMCT|BCT/i);
    await expect(page).not.toHaveURL('https://www.ixigo.com/trains', { timeout: 15000 });
    await expect(page).toHaveURL(/ixigo\.com\/trains/i);
  });

  test('TC_02: Validate that the search form shows all fields and the Search button', async () => {
    const { trainPage } = trainActions;
    await expect(trainPage.fromLabel).toBeVisible();
    await expect(trainPage.fromInput).toBeVisible();
    await expect(trainPage.toLabel).toBeVisible();
    await expect(trainPage.toInput).toBeVisible();
    await expect(trainPage.departureDateLabel).toBeVisible();
    await expect(trainPage.departureDateValue).toBeVisible();
    await expect(trainPage.searchButton).toBeVisible();
    await expect(trainPage.searchButton).toHaveText(/Search/i);
  });

  test('TC_03: Validate that station suggestions appear when user types a part of the name', async () => {
    await trainActions.typeStationQuery(trainActions.trainPage.fromInput, 'del');
    const suggestions = await trainActions.getAllSuggestionTexts();
    expect(suggestions.length).toBeGreaterThan(0);
    expect(suggestions.some((item) => /delhi|ndls|dli/i.test(item))).toBeTruthy();
  });

  test('TC_04: Validate that user can find a station by its code', async () => {
    await trainActions.typeStationQuery(trainActions.trainPage.fromInput, 'NDLS');
    const ndlsOption = trainActions.trainPage.getSuggestionByText(/New Delhi\s*\(NDLS\)/i).first();
    await expect(ndlsOption).toBeVisible({ timeout: 10000 });
    await ndlsOption.click();
    await expect(trainActions.trainPage.fromInput).toHaveValue(/NDLS|New Delhi/i);
  });

  test('TC_05: Validate that the swap button exchanges From and To', async () => {
    await trainActions.selectFromStation('New Delhi', /NDLS/i);
    await trainActions.selectToStation('Mumbai', /CSTM|CSMT/i);

    const initialFrom = await trainActions.trainPage.fromInput.inputValue();
    const initialTo = await trainActions.trainPage.toInput.inputValue();

    await trainActions.swapStations();

    await expect(trainActions.trainPage.fromInput).toHaveValue(initialTo);
    await expect(trainActions.trainPage.toInput).toHaveValue(initialFrom);
  });

  test('TC_06: Validate that "All stations" option searches trains from all stations of a city', async ({ page }) => {
    await trainActions.selectFromStation('Delhi', /All stations/i);
    await trainActions.selectToStation('Mumbai', /CSTM|CSMT|All stations/i);
    await trainActions.clickSearch();
    await expect(page).not.toHaveURL('https://www.ixigo.com/trains', { timeout: 15000 });
  });

  test('TC_07: Validate that search works with the default values in the form', async ({ page }) => {
    // Departure Date is pre-filled with a default date on page load; keep defaults and only fill stations.
    const defaultDate = await trainActions.trainPage.departureDateValue.innerText();
    expect(defaultDate.trim().length).toBeGreaterThan(0);

    await trainActions.searchTrains('New Delhi', /NDLS/i, 'Mumbai', /CSTM|CSMT|MMCT|BCT/i);
    await expect(page).not.toHaveURL('https://www.ixigo.com/trains', { timeout: 15000 });
  });

  test('TC_08: Validate that station search is not case sensitive', async () => {
    await trainActions.typeStationQuery(trainActions.trainPage.fromInput, 'ndls');
    const lowerResults = await trainActions.getAllSuggestionTexts();

    await trainActions.typeStationQuery(trainActions.trainPage.fromInput, 'NDLS');
    const upperResults = await trainActions.getAllSuggestionTexts();

    expect(lowerResults.length).toBeGreaterThan(0);
    expect(upperResults.length).toBeGreaterThan(0);
    expect(lowerResults.some((item) => /NDLS/i.test(item))).toBeTruthy();
    expect(upperResults.some((item) => /NDLS/i.test(item))).toBeTruthy();
  });

  test('TC_09: Validate that search is not allowed when From and To are both empty', async ({ page }) => {
    await expect(trainActions.trainPage.fromInput).toHaveValue('');
    await expect(trainActions.trainPage.toInput).toHaveValue('');
    await trainActions.clickSearch();
    await page.waitForTimeout(1000);
    await expect(page).toHaveURL('https://www.ixigo.com/trains');
  });

  test('TC_10: Validate that search is not allowed when From is empty', async ({ page }) => {
    await trainActions.selectToStation('Mumbai', /CSTM|CSMT/i);
    await expect(trainActions.trainPage.fromInput).toHaveValue('');
    await trainActions.clickSearch();
    await page.waitForTimeout(1000);
    await expect(page).toHaveURL('https://www.ixigo.com/trains');
  });

  test('TC_11: Validate that search is not allowed when To is empty', async ({ page }) => {
    await trainActions.selectFromStation('New Delhi', /NDLS/i);
    await expect(trainActions.trainPage.toInput).toHaveValue('');
    await trainActions.clickSearch();
    await page.waitForTimeout(1000);
    await expect(page).toHaveURL('https://www.ixigo.com/trains');
  });

  test('TC_12: Validate that search is not allowed when From and To are the same station', async ({ page }) => {
    await trainActions.selectFromStation('New Delhi', /NDLS/i);
    await trainActions.selectToStation('New Delhi', /NDLS/i);
    await trainActions.clickSearch();
    await page.waitForTimeout(1000);
    await expect(page).toHaveURL('https://www.ixigo.com/trains');
  });

  test('TC_13: Validate that a wrong station name is not accepted', async ({ page }) => {
    await trainActions.typeStationQuery(trainActions.trainPage.fromInput, 'InvalidStationXYZ999', false);
    await expect(trainActions.trainPage.popularStationsHeading).toBeVisible();
    const suggestions = await trainActions.getAllSuggestionTexts();
    expect(suggestions.some((item) => /InvalidStationXYZ999/i.test(item))).toBe(false);

    await trainActions.clickSearch();
    await page.waitForTimeout(1000);
    await expect(page).toHaveURL('https://www.ixigo.com/trains');
  });

  test('TC_14: Validate that special characters in station field are handled', async ({ page }) => {
    await trainActions.typeStationQuery(trainActions.trainPage.fromInput, '@#$%^&*!', false);
    await expect(trainActions.trainPage.popularStationsHeading).toBeVisible();
    const suggestions = await trainActions.getAllSuggestionTexts();
    expect(suggestions.some((item) => item.includes('@#$%^&*!'))).toBe(false);

    await expect(trainActions.trainPage.searchButton).toBeVisible();
    await trainActions.clickSearch();
    await page.waitForTimeout(1000);
    await expect(page).toHaveURL('https://www.ixigo.com/trains');
  });

  test('TC_15: Validate that script text in station field is not executed', async ({ page }) => {
    let dialogTriggered = false;
    page.on('dialog', async (dialog) => {
      dialogTriggered = true;
      await dialog.dismiss();
    });

    await trainActions.typeStationQuery(
      trainActions.trainPage.fromInput,
      '<script>alert("XSS")</script>',
      false
    );
    await trainActions.clickSearch();
    await page.waitForTimeout(1000);

    expect(dialogTriggered).toBe(false);
    await expect(page).toHaveURL('https://www.ixigo.com/trains');
  });
});
