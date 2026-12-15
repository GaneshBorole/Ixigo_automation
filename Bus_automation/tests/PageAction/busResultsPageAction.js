// tests/PageAction/busResultsPageAction.js
const { expect } = require('@playwright/test');
const { BaseClass } = require('../BaseLibrary/baseclass.js');
const { BusSearchPageAction } = require('./pageaction.js');
const { BusResultsPageObject } = require('../PageObject/busResultsPageObject.js');

class BusResultsPageAction extends BaseClass {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);
    this.searchAction = new BusSearchPageAction(page);
    this.resultsPage = new BusResultsPageObject(page);
  }

  async openBusResultsPage(sourceCity = 'Delhi', destinationCity = 'Jaipur') {
    await this.searchAction.openBusSearchPage();
    await this.searchAction.selectTomorrowOption();
    await this.searchAction.searchBuses(sourceCity, destinationCity);
    await expect(this.page).toHaveURL(/\/buses\/bus_search\//, { timeout: 30000 });
    await expect(this.resultsPage.resultsCountBanner).toBeVisible({ timeout: 30000 });
    await expect(this.resultsPage.sortContainer).toBeVisible({ timeout: 15000 });
  }

  async clickSortOption(label) {
    const btn = this.resultsPage.sortButtonByLabel(label);
    await this.waitForVisible(this.resultsPage.sortContainer, 15000);
    await this.clickElement(btn);
    const activeOk = await expect(btn)
      .toHaveClass(/\bactive\b/, { timeout: 6000 })
      .then(() => true)
      .catch(() => false);
    if (!activeOk) {
      await this.waitForVisible(btn, 15000);
      await btn.click();
      await expect(btn).toHaveClass(/\bactive\b/, { timeout: 15000 });
    }
    await this.page.waitForTimeout(400);
    return btn;
  }

  async getOrganicFares(limit = 10) {
    const count = Math.min(await this.resultsPage.organicCardFares.count(), limit);
    const fares = [];
    for (let i = 0; i < count; i++) {
      const txt = await this.resultsPage.organicCardFares.nth(i).innerText();
      const num = Number(txt.replace(/[^\d]/g, ''));
      if (!Number.isNaN(num)) fares.push(num);
    }
    return fares;
  }

  async getOrganicAvailableSeats(limit = 10) {
    const count = Math.min(await this.resultsPage.organicCardSeatInfos.count(), limit);
    const seats = [];
    for (let i = 0; i < count; i++) {
      const txt = await this.resultsPage.organicCardSeatInfos.nth(i).innerText();
      const match = txt.match(/(\d+)\s+Seats?/i);
      if (match) seats.push(Number(match[1]));
    }
    return seats;
  }

  async getOrganicRatings(limit = 10) {
    const count = Math.min(await this.resultsPage.organicCardRatings.count(), limit);
    const ratings = [];
    for (let i = 0; i < count; i++) {
      const txt = await this.resultsPage.organicCardRatings.nth(i).innerText();
      const match = txt.match(/(\d+\.\d+|\d+)/);
      if (match) ratings.push(Number(match[1]));
    }
    return ratings;
  }

  async getOrganicTimesInMinutes(locator, limit = 10) {
    const count = Math.min(await locator.count(), limit);
    const mins = [];
    for (let i = 0; i < count; i++) {
      const txt = (await locator.nth(i).innerText()).trim();
      const match = txt.match(/^(\d{1,2}):(\d{2})$/);
      if (match) mins.push(Number(match[1]) * 60 + Number(match[2]));
    }
    return mins;
  }

  isMonotonic(numbers) {
    if (numbers.length <= 1) return true;
    const nonDecreasing = numbers.every((v, i) => i === 0 || numbers[i - 1] <= v);
    const nonIncreasing = numbers.every((v, i) => i === 0 || numbers[i - 1] >= v);
    return nonDecreasing || nonIncreasing;
  }

  async getFirstOrganicCardSummary() {
    const firstCard = this.resultsPage.organicBusCards.first();
    await this.waitForVisible(firstCard);
    return {
      operator: (await firstCard.locator('.operator-identity .title').first().innerText()).trim(),
      busType: (await firstCard.locator('.bus-type-chip__text').first().innerText()).trim(),
      departureTime: (await firstCard.locator('.departure-time').first().innerText()).trim(),
      arrivalTime: (await firstCard.locator('.arrival-time').first().innerText()).trim(),
      duration: (await firstCard.locator('.travel-time').first().innerText()).trim(),
      fare: (await firstCard.locator('.fare').first().innerText()).trim(),
      seatInfo: (await firstCard.locator('.seat-info').first().innerText()).trim(),
    };
  }

  async openFirstBusDetails() {
    await this.clickElement(this.resultsPage.firstBusDetailsButton);
  }
}

module.exports = { BusResultsPageAction };
