// tests/PageAction/PageActionRunStatus.js
const { expect } = require('@playwright/test');
const { BaseClass } = require('../BaseLibrary/BaseClass');
const { PageObjectRunStatus } = require('../PageObject/PageObjectRunStatus');

class PageActionRunStatus extends BaseClass {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);
    this.pageObj = new PageObjectRunStatus(page);
  }

  async openTrainsAndClickRunStatusTile() {
    await this.openUrl('/trains');
    await this.waitForHydrated(this.pageObj.runStatusFeatureTile);
    await this.clickElement(this.pageObj.runStatusFeatureTile);
    await this.page.waitForURL(/\/trains\/train-running-status/);
    await this.waitForHydrated(this.pageObj.trainInput);
  }

  async navigateToRunStatusPage() {
    await this.openUrl('/trains/train-running-status');
    await this.waitForHydrated(this.pageObj.trainInput);
  }

  async searchAndSelectTrain(query) {
    await this.waitForHydrated(this.pageObj.trainInput);
    await expect(async () => {
      await this.typeText(this.pageObj.trainInput, query);
      const firstMatch = this.pageObj.suggestionTitle.filter({ hasText: new RegExp(query, 'i') }).first();
      await firstMatch.waitFor({ state: 'visible', timeout: 4000 });
      await firstMatch.click();
    }).toPass({ intervals: [500, 1000], timeout: 15_000 });
    await this.clickElement(this.pageObj.checkLiveStatusButton);
  }

  async selectStartDate(label) {
    const item = this.pageObj.dateItems.filter({ hasText: label }).first();
    await item.waitFor({ state: 'visible', timeout: 15_000 });
    await expect(async () => {
      await item.click();
      await expect(this.pageObj.selectedDateItem).toContainText(label, { timeout: 2000 });
    }).toPass({ intervals: [500, 1000], timeout: 15_000 });
  }
}

module.exports = { PageActionRunStatus };