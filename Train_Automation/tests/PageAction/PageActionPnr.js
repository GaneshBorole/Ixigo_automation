// tests/PageAction/PageActionPnr.js
const { BaseClass } = require('../BaseLibrary/BaseClass');
const { PageObjectPnr } = require('../PageObject/PageObjectPnr');

class PageActionPnr extends BaseClass {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);
    this.pageObj = new PageObjectPnr(page);
  }

  async openTrainsAndClickPnrTile() {
    await this.openUrl('/trains');
    await this.waitForHydrated(this.pageObj.pnrFeatureTile);
    await this.clickElement(this.pageObj.pnrFeatureTile);
    await this.page.waitForURL(/\/trains\/pnr-status/);
    await this.waitForHydrated(this.pageObj.pnrInput);
  }

  async navigateToPnrPage() {
    await this.openUrl('/trains/pnr-status');
    await this.waitForHydrated(this.pageObj.pnrInput);
  }

  async typePnrSequentially(text) {
    await this.waitForHydrated(this.pageObj.pnrInput);
    await this.pageObj.pnrInput.click();
    await this.pageObj.pnrInput.fill('');
    await this.pageObj.pnrInput.pressSequentially(text);
  }

  async pastePnr(text) {
    await this.waitForHydrated(this.pageObj.pnrInput);
    try {
      await this.page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
    } catch {
      // Clipboard permissions are Chromium-only; Firefox and WebKit reject unknown permission names.
    }
    await this.pageObj.pnrInput.click();
    await this.pageObj.pnrInput.fill('');
    await this.page.evaluate((val) => navigator.clipboard.writeText(val), text);
    await this.page.keyboard.press('Control+v');
  }

  async submitPnrByClick() {
    await this.clickElement(this.pageObj.checkPnrButton);
  }

  async submitPnrByEnter() {
    await this.pageObj.pnrInput.press('Enter');
  }
}

module.exports = { PageActionPnr };