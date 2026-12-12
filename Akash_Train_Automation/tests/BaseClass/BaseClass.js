/**
 * BaseClass provides shared Playwright browser and element interaction helpers
 * reused across Page Action classes.
 */
class BaseClass {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
  }

  /**
   * Navigates to a target URL and waits for DOM content to be ready.
   * @param {string} url
   */
  async navigateTo(url) {
    await this.page.goto(url, { waitUntil: 'domcontentloaded', timeout: 22000 });
  }

  /**
   * Waits for an element to become visible and clicks it.
   * @param {import('@playwright/test').Locator} locator
   */
  async clickElement(locator) {
    await locator.waitFor({ state: 'visible', timeout: 15000 });
    await locator.click();
  }

  /**
   * Focuses an input, clears existing value, and types text sequentially
   * so React autocomplete listeners fire reliably.
   * @param {import('@playwright/test').Locator} locator
   * @param {string} text
   */
  async typeSequentially(locator, text) {
    await locator.waitFor({ state: 'visible', timeout: 15000 });
    await locator.click();
    await locator.fill('');
    await this.page.waitForTimeout(150);
    if (text.length > 0) {
      await locator.pressSequentially(text, { delay: 50 });
    }
  }

  /**
   * Clears an input field.
   * @param {import('@playwright/test').Locator} locator
   */
  async clearInput(locator) {
    await locator.waitFor({ state: 'visible', timeout: 15000 });
    await locator.click();
    await locator.fill('');
  }

  /**
   * Returns the current value of an input element.
   * @param {import('@playwright/test').Locator} locator
   * @returns {Promise<string>}
   */
  async getInputValue(locator) {
    return locator.inputValue();
  }

  /**
   * Returns whether an element is currently visible.
   * @param {import('@playwright/test').Locator} locator
   * @returns {Promise<boolean>}
   */
  async isVisible(locator) {
    return locator.isVisible();
  }
}

module.exports = { BaseClass };
