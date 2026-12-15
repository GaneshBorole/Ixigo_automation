// tests/PageAction/PageActionTrainByName.js
const { expect } = require('@playwright/test');
const { BaseClass } = require('../BaseLibrary/BaseClass');
const { PageObjectTrainByName } = require('../PageObject/PageObjectTrainByName');

class PageActionTrainByName extends BaseClass {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);
    this.pageObj = new PageObjectTrainByName(page);
  }

  async openTrainsAndClickNameNumberTile() {
    await this.openUrl('/trains');
    await this.waitForHydrated(this.pageObj.trainByNameTile);
    await this.clickElement(this.pageObj.trainByNameTile);
    await this.page.waitForURL(/\/trains\/name-number/);
    await this.waitForHydrated(this.pageObj.trainSearchInput);
  }

  async navigateToTrainByNamePage() {
    await this.openUrl('/trains/name-number');
    await this.waitForHydrated(this.pageObj.trainSearchInput);
  }

  async typeTrainQuery(query) {
    await this.waitForHydrated(this.pageObj.trainSearchInput);
    await this.pageObj.trainSearchInput.click();
    await this.pageObj.trainSearchInput.fill('');
    await this.pageObj.trainSearchInput.pressSequentially(query, { delay: 30 });
  }

  getMatchingSuggestions(pattern) {
    return this.pageObj.suggestionTitle.filter({ hasText: new RegExp(pattern, 'i') });
  }

  async searchAndOpenTrain(query, matchPattern = query) {
    await expect(async () => {
      await this.typeTrainQuery(query);
      const firstMatch = this.getMatchingSuggestions(matchPattern).first();
      await firstMatch.waitFor({ state: 'visible', timeout: 4000 });
      await firstMatch.click();
    }).toPass({ intervals: [500, 1000], timeout: 15_000 });
    await this.page.waitForURL(/\/trains\/\d{5}/);
    await this.pageObj.routeHeading.waitFor({ state: 'visible' });
  }

  async pressEnterOnSearch() {
    await this.waitForHydrated(this.pageObj.trainSearchInput);
    await this.pageObj.trainSearchInput.press('Enter');
  }
}

module.exports = { PageActionTrainByName };
