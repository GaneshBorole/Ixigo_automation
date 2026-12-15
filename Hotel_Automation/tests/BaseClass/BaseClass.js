export class BaseClass {
  constructor(page) {
    this.page = page;
  }

  async openUrl(url) {
    await this.page.goto(url, { waitUntil: 'domcontentloaded' });
  }

  async click(locator) {
    await locator.click();
  }

  async tryClick(locator, timeout = 5000) {
    try {
      await locator.click({ timeout });
      return true;
    } catch {
      return false;
    }
  }

  async typeSlowly(locator, text) {
    await locator.click();
    await locator.pressSequentially(text, { delay: 80 });
    if ((await locator.inputValue()) !== text) {
      await locator.fill('');
      await locator.click();
      await locator.pressSequentially(text, { delay: 80 });
    }
  }

  async waitVisible(locator, timeout = 10000) {
    await locator.waitFor({ state: 'visible', timeout });
  }

  async isVisible(locator, timeout = 5000) {
    try {
      await locator.waitFor({ state: 'visible', timeout });
      return true;
    } catch {
      return false;
    }
  }

  async wait(ms) {
    await this.page.waitForTimeout(ms);
  }

  async switchToTab(urlPattern, timeout = 15000) {
    const end = Date.now() + timeout;
    while (Date.now() < end) {
      for (const tab of this.page.context().pages()) {
        if (urlPattern.test(tab.url())) {
          this.page = tab;
          return true;
        }
      }
      await this.page.waitForTimeout(500);
    }
    return false;
  }

  async hasTextInTabs(textPattern, timeout = 3000) {
    const end = Date.now() + timeout;
    while (Date.now() < end) {
      for (const tab of this.page.context().pages()) {
        try {
          const text = await tab.locator('body').innerText({ timeout: 1000 });
          if (textPattern.test(text)) return true;
        } catch {}
      }
      await this.page.waitForTimeout(500);
    }
    return false;
  }
}
