// tests/PageAction/PageActionSeatAvail.js
const { expect } = require('@playwright/test');
const { BaseClass } = require('../BaseLibrary/BaseClass');
const { PageObjectSeatAvail } = require('../PageObject/PageObjectSeatAvail');

class PageActionSeatAvail extends BaseClass {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);
    this.pageObj = new PageObjectSeatAvail(page);
  }

  async openTrainsAndClickSeatAvailTile() {
    await this.openUrl('/trains');
    await this.waitForHydrated(this.pageObj.seatAvailFeatureTile);
    await this.clickElement(this.pageObj.seatAvailFeatureTile);
    await this.page.waitForURL(/\/trains\/train-seat-availability/);
    await this.waitForHydrated(this.pageObj.originInput);
  }

  async navigateToSeatAvailPage() {
    await this.openUrl('/trains/train-seat-availability');
    await this.waitForHydrated(this.pageObj.originInput);
  }

  async selectStation(inputLocator, stationCode) {
    await this.waitForHydrated(inputLocator);
    await expect(async () => {
      await this.typeText(inputLocator, stationCode);
      const item = this.pageObj.suggestionItems.filter({ hasText: stationCode }).first();
      await item.waitFor({ state: 'visible', timeout: 5000 });
      await item.click();
    }).toPass({ intervals: [500, 1000], timeout: 25_000 });
  }

  async selectTomorrow() {
    await expect(async () => {
      await this.pageObj.tomorrowOption.click();
      await expect(this.pageObj.tomorrowOption).toHaveClass(/border-selection-outline/, { timeout: 2000 });
    }).toPass({ intervals: [300, 500, 1000], timeout: 10_000 });
  }

  async dismissPopupIfPresent() {
    if (await this.pageObj.notNowButton.isVisible().catch(() => false)) {
      await this.pageObj.notNowButton.click({ timeout: 2000 }).catch(() => {});
    }
  }

  async searchSeatAvailability(originCode, destCode, useTomorrow = true) {
    await this.selectStation(this.pageObj.originInput, originCode);
    await this.selectStation(this.pageObj.destinationInput, destCode);
    if (useTomorrow) {
      await this.selectTomorrow();
    }
    await this.clickElement(this.pageObj.checkAvailabilityButton);
    await this.page.waitForURL(/\/trains\/search-pwa\/from\//, { waitUntil: 'domcontentloaded' });
    await this.pageObj.availCards.first().waitFor({ state: 'visible', timeout: 20_000 });
    await this.dismissPopupIfPresent();
  }

  async selectClassCard(classCode) {
    const card = this.pageObj.getClassCard(classCode).first();
    await card.waitFor({ state: 'visible', timeout: 15_000 });
    await expect(async () => {
      await this.dismissPopupIfPresent();
      await card.click();
      await expect(card).toHaveClass(/_selected_/, { timeout: 3000 });
      await expect(this.pageObj.bookButtons.first()).toBeVisible({ timeout: 4000 });
    }).toPass({ intervals: [500, 1000], timeout: 15_000 });
    return card;
  }

  async getSelectedDrawerText() {
    await this.pageObj.bookButtons.first().waitFor({ state: 'visible' });
    return (await this.pageObj.bookButtons.first().locator('xpath=../..').innerText()).trim();
  }

  async submitEmptySearch() {
    await this.clickElement(this.pageObj.checkAvailabilityButton);
  }

  async submitSameOriginAndDestination(stationCode) {
    await this.selectStation(this.pageObj.originInput, stationCode);
    await this.selectStation(this.pageObj.destinationInput, stationCode);
    await this.clickElement(this.pageObj.checkAvailabilityButton);
  }
}

module.exports = { PageActionSeatAvail };
