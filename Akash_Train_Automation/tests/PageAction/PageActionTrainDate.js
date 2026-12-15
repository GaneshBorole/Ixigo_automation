const { expect } = require('@playwright/test');
const { PageActionTrain } = require('./PageActionTrain');
const { PageObjectTrainDate } = require('../PageObject/PageObjectTrainDate');

/**
 * PageActionTrainDate contains reusable actions for picking journey dates (Tomorrow, Day After, or Calendar popup).
 * It also reuses PageActionTrain when a test needs to search trains after picking a date.
 */
class PageActionTrainDate {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.trainActions = new PageActionTrain(page);
    this.datePage = new PageObjectTrainDate(page);
  }

  /**
   * Calculate a date N days from today and return it in 3 formats used by ixigo:
   * - uiText: text shown on the search bar (e.g. "Fri, 11 Dec")
   * - ariaLabel: label used inside the calendar popup (e.g. "December 11, 2026")
   * - urlDate: date format shown in the search results URL (e.g. "11-12-2026")
   * @param {number} daysAhead
   * @returns {{ uiText: string, ariaLabel: string, urlDate: string, monthDiff: number }}
   */
  getFormattedDate(daysAhead) {
    const today = new Date();
    const target = new Date(today.getFullYear(), today.getMonth(), today.getDate() + Number(daysAhead));

    const weekday = target.toLocaleDateString('en-US', { weekday: 'short' });
    const shortMonth = target.toLocaleDateString('en-US', { month: 'short' });
    const longMonth = target.toLocaleDateString('en-US', { month: 'long' });
    const dayPadded = String(target.getDate()).padStart(2, '0');
    const monthPadded = String(target.getMonth() + 1).padStart(2, '0');

    const monthDiff =
      (target.getFullYear() - today.getFullYear()) * 12 + (target.getMonth() - today.getMonth());

    return {
      uiText: `${weekday}, ${dayPadded} ${shortMonth}`,
      ariaLabel: `${longMonth} ${target.getDate()}, ${target.getFullYear()}`,
      urlDate: `${dayPadded}-${monthPadded}-${target.getFullYear()}`,
      monthDiff,
    };
  }

  /**
   * Opens ixigo Trains page and ensures React hydration is ready for date interactions.
   */
  async openTrainsPageReady() {
    await this.trainActions.openTrainSearchPage();
    await this.trainActions.waitForHydration(this.trainActions.trainPage.fromInput);
  }

  /**
   * Returns the currently displayed Departure Date text.
   * @returns {Promise<string>}
   */
  async getDisplayedDate() {
    return (await this.datePage.calendarField.innerText()).trim();
  }

  /**
   * Clicks Tomorrow or Day After quick option.
   * @param {'tomorrow' | 'dayAfter'} option
   */
  async selectQuickOption(option) {
    const locator =
      option === 'tomorrow' ? this.datePage.tomorrowOption : this.datePage.dayAfterOption;
    await this.trainActions.base.clickElement(locator);
    await this.page.waitForTimeout(300);
  }

  /**
   * Opens the Departure Date calendar popup.
   */
  async openCalendarPopup() {
    await this.trainActions.base.clickElement(this.datePage.calendarField);
    await this.datePage.calendarPopup.waitFor({ state: 'visible', timeout: 10000 });
  }

  /**
   * Picks a date N days from today inside the calendar popup.
   * @param {number} daysAhead
   * @returns {Promise<{ uiText: string, ariaLabel: string, urlDate: string }>}
   */
  async selectCalendarDateDaysAhead(daysAhead) {
    const formatted = this.getFormattedDate(daysAhead);
    await this.openCalendarPopup();

    // Advance calendar months if target falls in a subsequent month
    for (let i = 0; i < formatted.monthDiff; i++) {
      const tileVisible = await this.datePage
        .getCalendarDayTile(formatted.ariaLabel)
        .isVisible()
        .catch(() => false);
      if (!tileVisible && (await this.datePage.nextMonthButton.isVisible().catch(() => false))) {
        await this.datePage.nextMonthButton.click();
      }
    }

    const dayTile = this.datePage.getCalendarDayTile(formatted.ariaLabel);
    await dayTile.waitFor({ state: 'visible', timeout: 10000 });
    await dayTile.click();
    await this.page.waitForTimeout(300);
    return formatted;
  }
}

module.exports = { PageActionTrainDate };
