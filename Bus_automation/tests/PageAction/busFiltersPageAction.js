// tests/PageAction/busFiltersPageAction.js
const { expect } = require('@playwright/test');
const { BaseClass } = require('../BaseLibrary/baseclass.js');
const { BusSearchPageAction } = require('./pageaction.js');
const { BusFiltersPageObject } = require('../PageObject/busFiltersPageObject.js');

class BusFiltersPageAction extends BaseClass {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);
    this.searchAction = new BusSearchPageAction(page);
    this.filtersPage = new BusFiltersPageObject(page);
  }

  async openBusResultsPage(sourceCity = 'Delhi', destinationCity = 'Jaipur') {
    await this.searchAction.openBusSearchPage();
    await this.searchAction.selectTomorrowOption();
    await this.searchAction.searchBuses(sourceCity, destinationCity);
    await expect(this.page).toHaveURL(/\/buses\/bus_search\//, { timeout: 30000 });
    await expect(this.filtersPage.resultsCountBanner).toBeVisible({ timeout: 30000 });
    await expect(this.filtersPage.busTypeSection).toBeVisible({ timeout: 15000 });
  }

  async getResultsCount() {
    await this.waitForVisible(this.filtersPage.resultsCountBanner);
    const text = await this.filtersPage.resultsCountBanner.innerText();
    const match = text.match(/Showing\s+(\d+)\s+Buses/i);
    return match ? Number(match[1]) : 0;
  }

  async selectBusTypeFilter(label) {
    const btn = this.filtersPage.busTypeFilterButton(label);
    await this.clickElement(btn);
    await expect(btn).toHaveClass(/\bactive\b/, { timeout: 10000 });
  }

  async getBusTypeButtonAppearance(label) {
    const btn = this.filtersPage.busTypeFilterButton(label);
    await this.waitForVisible(btn);
    return await btn.evaluate((el) => ({
      className: el.className,
      borderColor: getComputedStyle(el).borderColor,
    }));
  }

  async getDisplayedBusTypes(limit = 10) {
    const count = await this.filtersPage.busCardTypes.count();
    const take = Math.min(count, limit);
    const types = [];
    for (let i = 0; i < take; i++) {
      types.push((await this.filtersPage.busCardTypes.nth(i).innerText()).trim());
    }
    return types;
  }

  async getSliderValues() {
    await this.waitForVisible(this.filtersPage.minFareSlider);
    await this.waitForVisible(this.filtersPage.maxFareSlider);
    const minNow = Number(await this.filtersPage.minFareSlider.getAttribute('aria-valuenow'));
    const maxNow = Number(await this.filtersPage.maxFareSlider.getAttribute('aria-valuenow'));
    const minBound = Number(await this.filtersPage.minFareSlider.getAttribute('aria-valuemin'));
    const maxBound = Number(await this.filtersPage.maxFareSlider.getAttribute('aria-valuemax'));
    return { minNow, maxNow, minBound, maxBound };
  }

  async dragSliderThumb(locator, deltaX) {
    await this.waitForVisible(locator, 15000);
    await locator.scrollIntoViewIfNeeded();
    const box = await locator.boundingBox();
    if (!box) {
      throw new Error('Unable to locate slider thumb bounding box.');
    }
    const startX = box.x + box.width / 2;
    const startY = box.y + box.height / 2;
    await this.page.mouse.move(startX, startY);
    await this.page.mouse.down();
    await this.page.mouse.move(startX + deltaX, startY, { steps: 5 });
    await this.page.mouse.up();
    await this.page.waitForTimeout(700);
  }

  async adjustMinFareSlider(offsetPx = 20) {
    const { minNow: before } = await this.getSliderValues();
    await this.dragSliderThumb(this.filtersPage.minFareSlider, Math.abs(offsetPx));
    const { minNow: after } = await this.getSliderValues();
    return { before, after };
  }

  async adjustMaxFareSlider(offsetPx = 20) {
    const { maxNow: before } = await this.getSliderValues();
    await this.dragSliderThumb(this.filtersPage.maxFareSlider, -Math.abs(offsetPx));
    const { maxNow: after } = await this.getSliderValues();
    return { before, after };
  }

  async getDisplayedFares(limit = 10, minNow = 0, maxNow = Infinity) {
    const cards = this.page.locator('[id^="service-card-body-"]:not(:has(.ad-chip))');
    const count = await cards.count();
    const take = Math.min(count, limit);
    const fares = [];
    for (let i = 0; i < take; i++) {
      const card = cards.nth(i);
      const fareLocator = card.locator('.fare').first();
      if ((await fareLocator.count()) === 0) continue;
      const txt = await fareLocator.innerText();
      const num = Number(txt.replace(/[^\d]/g, ''));
      if (Number.isNaN(num)) continue;

      if (num >= minNow && num <= maxNow) {
        fares.push(num);
        continue;
      }

      // Slider filters by pre-discount fare while Flash Offers show discounted .fare
      const strikeNum = await card.evaluate((el) => {
        const nodes = el.querySelectorAll('strike, del, s, span, div, p');
        for (const node of nodes) {
          if (node.children.length > 0) continue;
          const style = window.getComputedStyle(node);
          if (
            node.tagName === 'STRIKE' ||
            node.tagName === 'DEL' ||
            node.tagName === 'S' ||
            style.textDecorationLine.includes('line-through')
          ) {
            const m = (node.textContent || '').match(/₹\s*(\d+)/);
            if (m) return Number(m[1]);
          }
        }
        return null;
      });
      fares.push(strikeNum && strikeNum >= minNow && strikeNum <= maxNow ? strikeNum : num);
    }
    return fares;
  }

  async clearAllFilters() {
    await this.waitForVisible(this.filtersPage.clearAllButton);
    if (await this.filtersPage.clearAllButton.isEnabled()) {
      await this.filtersPage.clearAllButton.click();
      await expect(this.filtersPage.clearAllButton).toBeDisabled({ timeout: 10000 });
    }
  }
}

module.exports = { BusFiltersPageAction };
