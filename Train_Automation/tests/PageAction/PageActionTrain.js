// tests/PageAction/PageActionTrain.js
const { expect } = require('@playwright/test');
const { BaseClass } = require('../BaseLibrary/BaseClass');
const { PageObjectTrain } = require('../PageObject/PageObjectTrain');

class PageActionTrain extends BaseClass {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);
    this.pageObj = new PageObjectTrain(page);
  }

  async navigateToTrains() {
    await this.openUrl('/trains');
    await this.pageObj.dateValue.waitFor({ state: 'visible' });
    await this.pageObj.tomorrowOption.waitFor({ state: 'visible' });
    await this.waitForHydrated(this.pageObj.originInput);
  }

  async clickTomorrow() {
    await expect(async () => {
      await this.pageObj.tomorrowOption.click();
      await expect(this.pageObj.tomorrowOption).toHaveClass(/border-selection-outline/, { timeout: 2000 });
    }).toPass({ intervals: [300, 500, 1000], timeout: 10_000 });
  }

  async clickDayAfter() {
    await expect(async () => {
      await this.pageObj.dayAfterOption.click();
      await expect(this.pageObj.dayAfterOption).toHaveClass(/border-selection-outline/, { timeout: 2000 });
    }).toPass({ intervals: [300, 500, 1000], timeout: 10_000 });
  }

  async openCalendar() {
    await expect(async () => {
      if (!(await this.pageObj.calendarPopup.isVisible())) {
        await this.pageObj.dateValue.click();
        await expect(this.pageObj.calendarPopup).toBeVisible({ timeout: 2000 });
      }
    }).toPass({ intervals: [300, 500, 1000], timeout: 10_000 });
  }

  getDayTile(date) {
    const ariaLabel = this.formatCalendarAriaLabel(date);
    return this.pageObj.getDayTileByAriaLabel(ariaLabel);
  }

  async selectDateFromCalendar(targetDate) {
    await this.openCalendar();
    const tile = this.getDayTile(targetDate);

    for (let i = 0; i < 6; i++) {
      if ((await tile.count()) > 0) break;
      if (await this.pageObj.nextMonthButton.isDisabled()) break;
      await this.pageObj.nextMonthButton.click();
    }

    await tile.first().waitFor({ state: 'visible' });
    await tile.first().click();
  }

  async navigateToMaxAllowedMonth() {
    await this.openCalendar();
    for (let i = 0; i < 6; i++) {
      if (await this.pageObj.nextMonthButton.isDisabled()) break;
      await this.pageObj.nextMonthButton.click();
    }
  }

  async selectStation(inputLocator, stationCode) {
    await this.waitForHydrated(inputLocator);
    await expect(async () => {
      await this.typeText(inputLocator, stationCode);
      const item = this.pageObj.suggestionItems.filter({ hasText: stationCode }).first();
      await item.waitFor({ state: 'visible', timeout: 4000 });
      await item.click();
    }).toPass({ intervals: [500, 1000], timeout: 15_000 });
  }

  async fillOriginAndDestination(originCode, destCode) {
    await this.selectStation(this.pageObj.originInput, originCode);
    await this.selectStation(this.pageObj.destinationInput, destCode);
  }

  async clickSearch() {
    await this.clickElement(this.pageObj.searchButton);
  }
}

module.exports = { PageActionTrain };