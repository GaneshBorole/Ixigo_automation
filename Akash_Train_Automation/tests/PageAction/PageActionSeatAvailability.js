const { expect } = require('@playwright/test');
const { PageActionTrain } = require('./PageActionTrain');
const { PageObjectSeatAvailability } = require('../PageObject/PageObjectSeatAvailability');
const { readExcelData, readJsonData } = require('../Utils/dataReader');

/**
 * PageActionSeatAvailability implements reusable actions for TC_SeatAvail_05.
 * Composes PageActionTrain to reuse station selection and swap helpers.
 */
class PageActionSeatAvailability {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.trainActions = new PageActionTrain(page);
    this.seatAvailPage = new PageObjectSeatAvailability(page);
  }

  /**
   * Opens ixigo Trains home page and clicks the "Seat Availability" feature tile.
   */
  async openViaFeatureTile() {
    await this.trainActions.openTrainSearchPage();
    await this.trainActions.base.clickElement(this.seatAvailPage.seatAvailabilityTile);
    await expect(this.page).toHaveURL(/\/trains\/train-seat-availability/i, { timeout: 20000 });
    await this.trainActions.trainPage.fromInput.waitFor({ state: 'visible', timeout: 20000 });
  }

  /**
   * Navigates directly to the Seat Availability search page.
   */
  async openSeatAvailabilityPage() {
    await this.trainActions.base.navigateTo(this.seatAvailPage.seatAvailUrl);
    await this.trainActions.trainPage.fromInput.waitFor({ state: 'visible', timeout: 20000 });
  }

  /**
   * Dismisses the promotional refund modal on results page if it appears.
   */
  async dismissPromoModalIfVisible() {
    const visible = await this.seatAvailPage.notNowButton.isVisible().catch(() => false);
    if (visible) {
      await this.seatAvailPage.notNowButton.click();
      await this.page.waitForTimeout(400);
    }
  }

  /**
   * Polls until availability cards appear while dismissing any promo modal blocking the view.
   * @param {number} [timeoutMs=22000]
   * @returns {Promise<boolean>}
   */
  async waitForAvailabilityResults(timeoutMs = 22000) {
    const deadline = Date.now() + timeoutMs;
    while (Date.now() < deadline) {
      await this.dismissPromoModalIfVisible();
      if (await this.seatAvailPage.availabilityCards.first().isVisible().catch(() => false)) {
        return true;
      }
      await this.page.waitForTimeout(500);
    }
    return false;
  }

  /**
   * Searches seat availability for a route and waits for class availability cards.
   * @param {string} fromQuery
   * @param {string | RegExp} fromMatch
   * @param {string} toQuery
   * @param {string | RegExp} toMatch
   */
  async searchAvailability(fromQuery, fromMatch, toQuery, toMatch) {
    await this.trainActions.selectFromStation(fromQuery, fromMatch);
    await this.trainActions.selectToStation(toQuery, toMatch);

    if (await this.seatAvailPage.dayAfterOption.isVisible().catch(() => false)) {
      await this.seatAvailPage.dayAfterOption.click();
    }

    await this.trainActions.clickSearch();
    await expect(this.page).toHaveURL(/\/trains\/search-pwa\/from\//i, { timeout: 20000 });

    const loaded = await this.waitForAvailabilityResults(22000);
    if (!loaded) {
      await this.page.reload({ waitUntil: 'domcontentloaded', timeout: 22000 });
      const reloaded = await this.waitForAvailabilityResults(28000);
      if (!reloaded) {
        await this.seatAvailPage.availabilityCards.first().waitFor({ state: 'visible', timeout: 10000 });
      }
    }
    await this.dismissPromoModalIfVisible();
  }

  /**
   * Verifies availability cards exist for every class row in the Excel sheet.
   * @param {string} filePath
   * @param {string} sheetName
   * @returns {Promise<Array<{ tcId: string, classCode: string, count: number }>>}
   */
  async checkClassesFromExcel(filePath, sheetName) {
    const rows = readExcelData(filePath, sheetName);
    expect(rows.length).toBeGreaterThan(0);

    const first = rows[0];
    await this.searchAvailability(
      first.fromQuery,
      new RegExp(first.fromMatch, 'i'),
      first.toQuery,
      new RegExp(first.toMatch, 'i')
    );

    const results = [];
    for (const row of rows) {
      const cards = this.seatAvailPage.getClassCards(row.classCode);
      const count = await cards.count();
      results.push({ tcId: row.tcId, classCode: row.classCode, count });
    }
    return results;
  }

  /**
   * Reads route and class-change/swap config from JSON and runs availability search.
   * @param {string} filePath
   * @returns {Promise<any>}
   */
  async searchFromJsonConfig(filePath) {
    const data = readJsonData(filePath);
    await this.searchAvailability(
      data.route.fromQuery,
      new RegExp(data.route.fromMatch, 'i'),
      data.route.toQuery,
      new RegExp(data.route.toMatch, 'i')
    );
    return data;
  }

  /**
   * Returns text of visible availability cards to check fare and status formatting.
   * @returns {Promise<string[]>}
   */
  async getAvailabilityCardTexts() {
    const texts = await this.seatAvailPage.availabilityCards.allInnerTexts();
    return texts.map((t) => t.replace(/\s+/g, ' ').trim()).filter(Boolean);
  }

  /**
   * Clicks an initial class card on the first train, then switches to another class card
   * and returns the selected class text before and after switching.
   * @param {string} initialClass
   * @param {string} updatedClass
   * @returns {Promise<{ beforeClass: string, afterClass: string }>}
   */
  async changeClassAndVerify(initialClass, updatedClass) {
    const firstCard = this.seatAvailPage.getClassCards(initialClass).first();
    await firstCard.scrollIntoViewIfNeeded();
    await firstCard.click();
    await expect(this.seatAvailPage.selectedClassCard).toContainText(
      new RegExp(`^${initialClass}\\b`, 'i'),
      { timeout: 10000 }
    );
    await this.seatAvailPage.expandedCalendarLink.waitFor({ state: 'visible', timeout: 15000 });
    const beforeClass = (await this.seatAvailPage.selectedClassCard.innerText()).trim();

    const secondCard = this.seatAvailPage.getClassCards(updatedClass).first();
    await secondCard.scrollIntoViewIfNeeded();
    await secondCard.click();
    await expect(this.seatAvailPage.selectedClassCard).toContainText(
      new RegExp(`^${updatedClass}\\b`, 'i'),
      { timeout: 10000 }
    );
    const afterClass = (await this.seatAvailPage.selectedClassCard.innerText()).trim();

    return { beforeClass, afterClass };
  }
}

module.exports = { PageActionSeatAvailability };
