/**
 * BaseClass has common Playwright helper methods (open URL, click, type, clear, read value).
 * Every Page Action class uses this so we don't repeat the same Playwright code everywhere.
 */
class BaseClass {
  /**
   * Save the Playwright page object so all helper methods can use it.
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
  }

  /**
   * Open the given web page URL and wait until the basic HTML (DOM) is loaded.
   * @param {string} url
   */
  async navigateTo(url) {
    await this.page.goto(url, { waitUntil: 'domcontentloaded', timeout: 22000 });
  }

  /**
   * Wait for a button/link/element to show on screen, then click it.
   * @param {import('@playwright/test').Locator} locator
   */
  async clickElement(locator) {
    await locator.waitFor({ state: 'visible', timeout: 15000 });
    await locator.click();
  }

  /**
   * Click a card/link that opens another page, and retry if the page wasn't ready for the first click.
   * Useful for React/Next.js pages where buttons appear before JavaScript finishes loading.
   * @param {import('@playwright/test').Locator} locator
   * @param {RegExp} urlPattern
   * @param {number} [timeoutMs=25000]
   */
  async clickAndWaitForUrl(locator, urlPattern, timeoutMs = 25000) {
    const deadline = Date.now() + timeoutMs;
    let lastError;
    while (Date.now() < deadline) {
      // Stop early if the page already moved to the expected URL
      if (urlPattern.test(this.page.url())) return;
      const remaining = deadline - Date.now();
      try {
        await locator.waitFor({ state: 'visible', timeout: Math.min(8000, Math.max(1000, remaining)) });
        await locator.scrollIntoViewIfNeeded().catch(() => {});
        await locator.click();
        // Wait briefly to see if the click changed the URL; if not, loop and click again
        await this.page.waitForURL(urlPattern, {
          timeout: Math.min(5000, Math.max(1000, deadline - Date.now())),
        });
        return;
      } catch (err) {
        lastError = err;
        if (urlPattern.test(this.page.url())) return;
      }
    }
    throw lastError || new Error(`URL did not match ${urlPattern} within ${timeoutMs}ms`);
  }

  /**
   * Click an input box, clear old text, and type one character at a time.
   * Typing slowly triggers React dropdown/autocomplete suggestions reliably.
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
   * Clear all text inside an input box.
   * @param {import('@playwright/test').Locator} locator
   */
  async clearInput(locator) {
    await locator.waitFor({ state: 'visible', timeout: 15000 });
    await locator.click();
    await locator.fill('');
  }

  /**
   * Read and return the current text typed inside an input box.
   * @param {import('@playwright/test').Locator} locator
   * @returns {Promise<string>}
   */
  async getInputValue(locator) {
    return locator.inputValue();
  }

  /**
   * Check whether an element is currently visible on the page (true/false).
   * @param {import('@playwright/test').Locator} locator
   * @returns {Promise<boolean>}
   */
  async isVisible(locator) {
    return locator.isVisible();
  }
}

module.exports = { BaseClass };
