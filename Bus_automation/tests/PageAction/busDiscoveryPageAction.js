// tests/PageAction/busDiscoveryPageAction.js
const { expect } = require('@playwright/test');
const { BaseClass } = require('../BaseLibrary/baseclass.js');
const { BusSearchPageAction } = require('./pageaction.js');
const { BusDiscoveryPageObject } = require('../PageObject/busDiscoveryPageObject.js');

class BusDiscoveryPageAction extends BaseClass {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);
    this.searchAction = new BusSearchPageAction(page);
    this.discoveryPage = new BusDiscoveryPageObject(page);
  }

  async openBusResultsPage(sourceCity = 'Delhi', destinationCity = 'Jaipur') {
    await this.searchAction.openBusSearchPage();
    await this.searchAction.selectTomorrowOption();
    await this.searchAction.searchBuses(sourceCity, destinationCity);
    await expect(this.page).toHaveURL(/\/buses\/bus_search\//, { timeout: 30000 });
    await expect(this.discoveryPage.resultsCountBanner).toBeVisible({ timeout: 30000 });
    await expect(this.discoveryPage.departureSection).toBeVisible({ timeout: 15000 });
  }

  async getResultsCount() {
    await this.waitForVisible(this.discoveryPage.resultsCountBanner);
    const text = await this.discoveryPage.resultsCountBanner.innerText();
    const match = text.match(/Showing\s+(\d+)\s+Buses/i);
    return match ? Number(match[1]) : 0;
  }

  async selectDepartureTimeSlot(slotLabel) {
    const btn = this.discoveryPage.departureFilterButton(slotLabel);
    await this.clickElement(btn);
    await expect(btn).toHaveClass(/\bactive\b/, { timeout: 10000 });
  }

  async getDisplayedDepartureMinutes(limit = 10) {
    const count = await this.discoveryPage.busCardDepartureTimes.count();
    const take = Math.min(count, limit);
    const minutes = [];
    for (let i = 0; i < take; i++) {
      const txt = (await this.discoveryPage.busCardDepartureTimes.nth(i).innerText()).trim();
      const match = txt.match(/^(\d{1,2}):(\d{2})$/);
      if (match) {
        minutes.push(Number(match[1]) * 60 + Number(match[2]));
      }
    }
    return minutes;
  }

  async selectPopularTab(tabName) {
    const tab = this.discoveryPage.popularTab(tabName);
    await this.clickElement(tab);
    await expect(tab).toHaveClass(/\bactive\b/, { timeout: 10000 });
  }

  async getPopularFilterPillTexts() {
    await expect(this.discoveryPage.popularFilterPills.first()).toBeVisible({ timeout: 10000 });
    const raw = await this.discoveryPage.popularFilterPills.allInnerTexts();
    return raw.map((t) => t.replace(/^Popular\s*/i, '').trim()).filter(Boolean);
  }

  async selectPopularFilterPill(index = 0) {
    const pill = this.discoveryPage.popularFilterPills.nth(index);
    await this.waitForVisible(pill);
    const rawText = await pill.innerText();
    const cleanText = rawText.replace(/^Popular\s*/i, '').replace(/\.\.\.$/, '').trim();
    await pill.click();
    await expect(pill).toHaveClass(/\bactive\b/, { timeout: 10000 });
    return { pill, rawText, cleanText };
  }

  async getDisplayedOperators(limit = 10) {
    const texts = await this.discoveryPage.busCardOperators.allInnerTexts();
    return texts.map((t) => t.trim()).filter(Boolean).slice(0, limit);
  }

  async expandSidebarSection(sectionName) {
    const header = this.discoveryPage.sidebarCollapsibleHeader(sectionName);
    await header.scrollIntoViewIfNeeded();
    await this.clickElement(header);
  }

  async clearAllFilters() {
    await this.waitForVisible(this.discoveryPage.clearAllButton);
    if (await this.discoveryPage.clearAllButton.isEnabled()) {
      await this.discoveryPage.clearAllButton.click();
      await expect(this.discoveryPage.clearAllButton).toBeDisabled({ timeout: 10000 });
    }
  }
}

module.exports = { BusDiscoveryPageAction };
