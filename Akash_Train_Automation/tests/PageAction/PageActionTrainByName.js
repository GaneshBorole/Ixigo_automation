const { expect } = require('@playwright/test');
const { BaseClass } = require('../BaseClass/BaseClass');
const { PageObjectTrainByName } = require('../PageObject/PageObjectTrainByName');
const { readExcelData, readJsonData } = require('../Utils/dataReader');

/**
 * PageActionTrainByName implements reusable actions for TC_TrainByName_06.
 */
class PageActionTrainByName {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.base = new BaseClass(page);
    this.trainByNamePage = new PageObjectTrainByName(page);
  }

  /**
   * Opens ixigo Trains home page and clicks the "Train by Name/No." feature tile.
   */
  async openViaFeatureTile() {
    await this.base.navigateTo(this.trainByNamePage.trainsHomeUrl);
    await this.base.clickElement(this.trainByNamePage.trainByNameTile);
    await expect(this.page).toHaveURL(/\/trains\/name-number/i, { timeout: 20000 });
    await this.trainByNamePage.searchInput.waitFor({ state: 'visible', timeout: 20000 });
  }

  /**
   * Navigates directly to the Train by Name/No. search page.
   */
  async openTrainByNamePage() {
    await this.base.navigateTo(this.trainByNamePage.nameNumberUrl);
    await this.trainByNamePage.searchInput.waitFor({ state: 'visible', timeout: 20000 });
  }

  /**
   * Types a train name or number into the search box and waits for suggestions.
   * Retries typing if React hydration was not ready on the first attempt.
   * @param {string} query
   */
  async searchTrainQuery(query) {
    if (query.trim().length === 0) {
      await this.base.typeSequentially(this.trainByNamePage.searchInput, query);
      return;
    }

    const expectedMatch = this.trainByNamePage.getSuggestionByText(new RegExp(query, 'i')).first();
    await expect(async () => {
      await this.base.typeSequentially(this.trainByNamePage.searchInput, query);
      await expectedMatch.waitFor({ state: 'visible', timeout: 5000 });
    }).toPass({ timeout: 25000 });
  }

  /**
   * Returns all visible train suggestion texts.
   * @returns {Promise<string[]>}
   */
  async getTrainSuggestions() {
    const items = await this.trainByNamePage.suggestionRows.allInnerTexts();
    return items.map((text) => text.replace(/\s+/g, ' ').trim()).filter(Boolean);
  }

  /**
   * Types a query, clicks the matching train suggestion, and waits for the train route page.
   * @param {string} query
   * @param {string | RegExp} matchPattern
   */
  async searchAndSelectTrain(query, matchPattern) {
    const matchingItem = this.trainByNamePage.getSuggestionByText(matchPattern).first();
    await expect(async () => {
      await this.searchTrainQuery(query);
      await matchingItem.waitFor({ state: 'visible', timeout: 6000 });
    }).toPass({ timeout: 25000 });

    await matchingItem.click();
    await expect(this.page).toHaveURL(/\/trains\/\d+/i, { timeout: 20000 });
  }

  /**
   * Presses Enter on the search input (used for empty-input validation).
   */
  async submitWithEnter() {
    await this.trainByNamePage.searchInput.press('Enter');
    await this.page.waitForTimeout(800);
  }

  /**
   * Verifies train route summary and station timings table are visible.
   */
  async verifyRouteAndTimingsVisible() {
    await expect(this.trainByNamePage.trainRouteHeading).toBeVisible({ timeout: 15000 });
    await expect(this.trainByNamePage.scheduleHeading).toBeVisible();
    await expect(this.trainByNamePage.scheduleHeaderCode).toBeVisible();
    await expect(this.trainByNamePage.scheduleHeaderArrives).toBeVisible();
    await expect(this.trainByNamePage.scheduleHeaderDeparts).toBeVisible();
  }

  /**
   * Verifies running days of the train are visible.
   */
  async verifyRunningDaysVisible() {
    await expect(this.trainByNamePage.runningDaysLabel).toBeVisible({ timeout: 15000 });
    await expect(this.trainByNamePage.runningDaysRow).toBeVisible();
  }

  /**
   * Searches and opens train details for every row in an Excel sheet.
   * @param {string} filePath
   * @param {string} sheetName
   * @returns {Promise<string[]>}
   */
  async searchTrainsFromExcel(filePath, sheetName) {
    const rows = readExcelData(filePath, sheetName);
    expect(rows.length).toBeGreaterThan(0);

    const urls = [];
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      if (i > 0) await this.openTrainByNamePage();
      await this.searchAndSelectTrain(String(row.query), new RegExp(row.matchText, 'i'));
      urls.push(this.page.url());
    }
    return urls;
  }

  /**
   * Checks partial and case-insensitive train searches from a JSON data file.
   * @param {string} filePath
   * @returns {Promise<{ partial: string[], lower: string[], upper: string[], data: any }>}
   */
  async checkTrainSuggestionsFromJson(filePath) {
    const data = readJsonData(filePath);
    await this.searchTrainQuery(data.partialSearch.query);
    const partial = await this.getTrainSuggestions();

    await this.searchTrainQuery(data.caseInsensitiveSearch.lowerQuery);
    const lower = await this.getTrainSuggestions();

    await this.searchTrainQuery(data.caseInsensitiveSearch.upperQuery);
    const upper = await this.getTrainSuggestions();

    return { partial, lower, upper, data };
  }
}

module.exports = { PageActionTrainByName };
