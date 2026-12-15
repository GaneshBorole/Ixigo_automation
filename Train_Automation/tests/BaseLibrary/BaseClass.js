// tests/BaseLibrary/BaseClass.js

const DAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_LONG = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

class BaseClass {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
  }

  async openUrl(path) {
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        await this.page.goto(path, { waitUntil: 'domcontentloaded' });
        return;
      } catch (err) {
        if (attempt === 2) throw err;
        await this.page.waitForTimeout(500);
      }
    }
  }

  async waitForHydrated(locator) {
    await locator.waitFor({ state: 'visible', timeout: 20_000 });
    const deadline = Date.now() + 20_000;
    while (Date.now() < deadline) {
      const hydrated = await locator
        .evaluate(
          (el) =>
            Boolean(el) &&
            el.isConnected &&
            Object.keys(el).some((k) => k.startsWith('__reactProps$') || k.startsWith('__reactEvents$'))
        )
        .catch(() => false);
      if (hydrated) return;
      await this.page.waitForTimeout(100);
    }
    throw new Error(`Timed out waiting for React hydration on ${locator}`);
  }

  async clickElement(locator) {
    await locator.waitFor({ state: 'visible' });
    await locator.click();
  }

  async typeText(locator, text) {
    await locator.waitFor({ state: 'visible' });
    await locator.click();
    await locator.fill(text);
  }

  async getElementText(locator) {
    await locator.waitFor({ state: 'visible' });
    return (await locator.innerText()).trim();
  }

  getOffsetDate(offsetDays = 0) {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() + offsetDays);
    return date;
  }

  // e.g. "Thu, 10 Dec"
  formatFieldDate(date) {
    const dayName = DAYS_SHORT[date.getDay()];
    const dayNum = String(date.getDate()).padStart(2, '0');
    const monthName = MONTHS_SHORT[date.getMonth()];
    return `${dayName}, ${dayNum} ${monthName}`;
  }

  // e.g. "December 10, 2026"
  formatCalendarAriaLabel(date) {
    const monthName = MONTHS_LONG[date.getMonth()];
    const dayNum = date.getDate();
    const year = date.getFullYear();
    return `${monthName} ${dayNum}, ${year}`;
  }

  // e.g. "10-12-2026"
  formatUrlDate(date) {
    const dayNum = String(date.getDate()).padStart(2, '0');
    const monthNum = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${dayNum}-${monthNum}-${year}`;
  }

  // e.g. "10 Dec"
  formatShortDayMonth(date) {
    const dayNum = String(date.getDate()).padStart(2, '0');
    const monthName = MONTHS_SHORT[date.getMonth()];
    return `${dayNum} ${monthName}`;
  }
}

module.exports = { BaseClass };