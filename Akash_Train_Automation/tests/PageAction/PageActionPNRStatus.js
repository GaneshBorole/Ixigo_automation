const { expect } = require('@playwright/test');
const { BaseClass } = require('../BaseClass/BaseClass');
const { PageObjectPNRStatus } = require('../PageObject/PageObjectPNRStatus');

/**
 * PageActionPNRStatus implements reusable actions for TC_PNRStatus_03.
 */
class PageActionPNRStatus {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.base = new BaseClass(page);
    this.pnrPage = new PageObjectPNRStatus(page);
  }

  /**
   * Opens ixigo Trains home page and clicks the "PNR Status" feature tile.
   */
  async openViaFeatureTile() {
    await this.base.navigateTo(this.pnrPage.trainsHomeUrl);
    await this.base.clickElement(this.pnrPage.pnrStatusTile);
    await expect(this.page).toHaveURL(/\/trains\/pnr-status/i, { timeout: 20000 });
    await this.pnrPage.pnrInput.waitFor({ state: 'visible', timeout: 20000 });
  }

  /**
   * Navigates directly to the PNR Status search page and waits for the input to hydrate.
   */
  async openPnrStatusPage() {
    await this.base.navigateTo(this.pnrPage.pnrStatusUrl);
    await this.pnrPage.pnrInput.waitFor({ state: 'visible', timeout: 20000 });
    await this.page.waitForTimeout(1500);
  }

  /**
   * Types a PNR value into the PNR input field and returns the resulting field value.
   * @param {string} pnrValue
   * @returns {Promise<string>}
   */
  async enterPnrText(pnrValue) {
    await this.base.typeSequentially(this.pnrPage.pnrInput, pnrValue);
    return this.pnrPage.pnrInput.inputValue();
  }

  /**
   * Copies a PNR to the browser clipboard and pastes it into the PNR input via Ctrl+V.
   * @param {string} pnrValue
   * @returns {Promise<string>}
   */
  async pastePnrIntoField(pnrValue) {
    await this.page
      .context()
      .grantPermissions(['clipboard-read', 'clipboard-write'])
      .catch(() => {});
    await this.pnrPage.pnrInput.click();
    await this.page.evaluate((text) => {
      const temp = document.createElement('input');
      temp.id = '__temp_pnr_copy__';
      temp.value = text;
      temp.style.position = 'fixed';
      temp.style.top = '0';
      temp.style.left = '0';
      temp.style.opacity = '0.01';
      document.body.appendChild(temp);
    }, pnrValue);
    const tempInput = this.page.locator('#__temp_pnr_copy__');
    await tempInput.click();
    await tempInput.selectText();
    await tempInput.press('Control+c');
    await this.page.evaluate(() => {
      document.getElementById('__temp_pnr_copy__')?.remove();
    });

    await this.pnrPage.pnrInput.click();
    await this.pnrPage.pnrInput.fill('');
    await this.pnrPage.pnrInput.press('Control+v');
    await this.page.waitForTimeout(300);
    let pasted = await this.pnrPage.pnrInput.inputValue();

    // If another parallel headed browser steals OS focus during Ctrl+C/Ctrl+V, dispatch paste directly
    if (!pasted) {
      await this.pnrPage.pnrInput.evaluate((input, text) => {
        const dt = new DataTransfer();
        dt.setData('text/plain', text);
        input.dispatchEvent(
          new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })
        );
        if (!input.value) {
          const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
          setter.call(input, text);
          input.dispatchEvent(new Event('input', { bubbles: true }));
        }
      }, pnrValue);
      await this.page.waitForTimeout(200);
      pasted = await this.pnrPage.pnrInput.inputValue();
    }
    return pasted;
  }

  /**
   * Enters a PNR and submits using either Enter key or the "Check PNR Status" button.
   * @param {string} pnrValue
   * @param {boolean} [useEnterKey=false]
   */
  async checkPnrStatus(pnrValue, useEnterKey = false) {
    await this.enterPnrText(pnrValue);
    if (useEnterKey) {
      await this.pnrPage.pnrInput.press('Enter');
    } else {
      await this.base.clickElement(this.pnrPage.checkPnrButton);
    }
    await expect(this.page).toHaveURL(/\/trains\/pnr-status\/\d{10}/i, { timeout: 20000 });
    await this.page.waitForTimeout(3500);
  }

  /**
   * Verifies that a valid PNR result rendered without "PNR Not Found".
   */
  async verifyValidPnrStatusLoaded() {
    const isNotFound = await this.pnrPage.notFoundError.isVisible().catch(() => false);
    expect(isNotFound, 'Expected an active valid PNR result, but ixigo returned PNR Not Found').toBe(false);
  }

  /**
   * Verifies train number and journey details are displayed for a valid PNR.
   */
  async verifyTrainAndJourneyDetails() {
    await this.verifyValidPnrStatusLoaded();
    const contentText = await this.pnrPage.mainContent.innerText();
    expect(contentText).toMatch(/\b\d{5}\b/);
    expect(contentText).toMatch(/(Boarding|Destination|Departure|Arrival|From|To)/i);
  }

  /**
   * Verifies passenger-wise booking status is displayed for a valid PNR.
   */
  async verifyPassengerBookingStatus() {
    await this.verifyValidPnrStatusLoaded();
    const contentText = await this.pnrPage.mainContent.innerText();
    expect(contentText).toMatch(/(Passenger\s*1|Booking Status|Current Status|CNF|RAC|WL)/i);
  }

  /**
   * Clicks Check PNR Status when the input is empty and asserts validation stays on page.
   */
  async submitEmptyPnrAndVerifyBlocked() {
    await this.base.clearInput(this.pnrPage.pnrInput);
    await this.base.clickElement(this.pnrPage.checkPnrButton);
    await expect(this.pnrPage.emptyPnrError).toBeVisible({ timeout: 5000 });
    await expect(this.page).toHaveURL('https://www.ixigo.com/trains/pnr-status');
  }
}

module.exports = { PageActionPNRStatus };
