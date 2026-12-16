import { expect } from '@playwright/test';
import { BaseClass } from '../../BaseLibrary/BaseClass.js';
import { PageObjectTrain } from '../PageObject/AkashPageObjectTrain.js';
import { readExcelData, readJsonData } from '../../../../utils/testDataReader.js';

/**
 * PageActionTrain contains reusable user actions for Train Search (open page, pick From/To stations, swap, search).
 * Both Playwright TestScripts and Cucumber StepDefinitions call these methods.
 */
class PageActionTrain {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.base = new BaseClass(page);
    this.trainPage = new PageObjectTrain(page);
  }

  /**
   * Open the ixigo Trains home page and wait until the From input box appears.
   */
  async openTrainSearchPage() {
    await this.base.navigateTo(this.trainPage.url);
    await this.trainPage.fromInput.waitFor({ state: 'visible', timeout: 22000 });
  }

  /**
   * Wait until the page's JavaScript (React) is ready and the From/To box gets the active blue border when clicked.
   * Without this check, typing immediately after page load can get ignored by React.
   * @param {import('@playwright/test').Locator} [inputLocator]
   */
  async waitForHydration(inputLocator) {
    const isDestination = inputLocator === this.trainPage.toInput;
    const container = isDestination
      ? this.trainPage.destinationContainer
      : this.trainPage.originContainer;
    const activeIndicator = isDestination
      ? this.trainPage.destinationActiveIndicator
      : this.trainPage.originActiveIndicator;

    await expect(async () => {
      const cls = (await activeIndicator.getAttribute('class')) || '';
      if (!/border-subbrand-500/.test(cls)) {
        await container.click();
      }
      await expect(activeIndicator).toHaveClass(/border-subbrand-500/, {
        timeout: 1000,
      });
    }).toPass({ timeout: 35000 });
  }

  /**
   * Types a query into a station input and waits for suggestion items to render.
   * @param {import('@playwright/test').Locator} inputLocator
   * @param {string} query
   * @param {boolean} [expectSuggestions=true]
   */
  async typeStationQuery(inputLocator, query, expectSuggestions = true) {
    await this.waitForHydration(inputLocator);
    await this.base.typeSequentially(inputLocator, query);
    if (expectSuggestions) {
      await this.trainPage.suggestionItems
        .first()
        .waitFor({ state: 'visible', timeout: 6000 })
        .catch(() => {});
    } else {
      await this.page.waitForTimeout(1200);
    }
  }

  /**
   * Types a query into a station field and selects the matching suggestion item.
   * @param {import('@playwright/test').Locator} inputLocator
   * @param {string} query
   * @param {string | RegExp} optionMatch
   */
  async selectStation(inputLocator, query, optionMatch) {
    const matchingOption = this.trainPage.getSuggestionByText(optionMatch).first();
    await expect(async () => {
      await this.typeStationQuery(inputLocator, query);
      await matchingOption.waitFor({ state: 'visible', timeout: 8000 });
    }).toPass({ timeout: 25000 });
    await matchingOption.click();
    await this.page.waitForTimeout(250);
  }

  /**
   * Selects an origin station from autocomplete suggestions.
   * @param {string} query
   * @param {string | RegExp} optionMatch
   */
  async selectFromStation(query, optionMatch) {
    await this.selectStation(this.trainPage.fromInput, query, optionMatch);
  }

  /**
   * Selects a destination station from autocomplete suggestions.
   * @param {string} query
   * @param {string | RegExp} optionMatch
   */
  async selectToStation(query, optionMatch) {
    await this.selectStation(this.trainPage.toInput, query, optionMatch);
  }

  /**
   * Returns all visible autocomplete suggestion texts.
   * @returns {Promise<string[]>}
   */
  async getAllSuggestionTexts() {
    const items = await this.trainPage.suggestionItems.allInnerTexts();
    return items.map((text) => text.replace(/\s+/g, ' ').trim()).filter(Boolean);
  }

  /**
   * Clicks the Swap button between From and To.
   */
  async swapStations() {
    await this.base.clickElement(this.trainPage.swapButton);
  }

  /**
   * Clicks the Search button.
   */
  async clickSearch() {
    await this.base.clickElement(this.trainPage.searchButton);
  }

  /**
   * Selects both stations and submits the train search form.
   * @param {string} fromQuery
   * @param {string | RegExp} fromMatch
   * @param {string} toQuery
   * @param {string | RegExp} toMatch
   */
  async searchTrains(fromQuery, fromMatch, toQuery, toMatch) {
    await this.selectFromStation(fromQuery, fromMatch);
    await this.selectToStation(toQuery, toMatch);
    await this.clickSearch();
  }

  /**
   * Returns current From and To input values.
   * @returns {Promise<{ from: string, to: string }>}
   */
  async getStationValues() {
    return {
      from: await this.trainPage.fromInput.inputValue(),
      to: await this.trainPage.toInput.inputValue(),
    };
  }

  /**
   * Verifies that From, To, Date, and Search button are visible on the form.
   */
  async verifyFormFieldsVisible() {
    await expect(this.trainPage.fromLabel).toBeVisible();
    await expect(this.trainPage.fromInput).toBeVisible();
    await expect(this.trainPage.toLabel).toBeVisible();
    await expect(this.trainPage.toInput).toBeVisible();
    await expect(this.trainPage.departureDateLabel).toBeVisible();
    await expect(this.trainPage.departureDateValue).toBeVisible();
    await expect(this.trainPage.searchButton).toBeVisible();
    await expect(this.trainPage.searchButton).toHaveText(/Search/i);
  }

  /**
   * Runs train searches for all rows in an Excel sheet and returns resulting URLs.
   * @param {string} filePath
   * @param {string} sheetName
   * @returns {Promise<string[]>}
   */
  async searchRoutesFromExcel(filePath, sheetName) {
    const routes = readExcelData(filePath, sheetName);
    expect(routes.length).toBeGreaterThan(0);

    const toPattern = (value) =>
      String(value).trim().toUpperCase() === 'CSMT' ? /CSTM|CSMT/i : new RegExp(value, 'i');

    const urls = [];
    for (let i = 0; i < routes.length; i++) {
      const row = routes[i];
      if (i > 0) await this.openTrainSearchPage();
      await this.searchTrains(
        row.fromQuery,
        toPattern(row.fromMatch),
        row.toQuery,
        toPattern(row.toMatch)
      );
      await expect(this.page).not.toHaveURL('https://www.ixigo.com/trains', { timeout: 15000 });
      urls.push(this.page.url());
    }
    return urls;
  }

  /**
   * Tests all invalid station inputs from a JSON file and returns verification results.
   * @param {string} filePath
   * @returns {Promise<Array<{ popularVisible: boolean, matchedSuggestion: boolean, finalUrl: string }>>}
   */
  async checkInvalidStationsFromJson(filePath) {
    const rows = readJsonData(filePath);
    expect(rows.length).toBeGreaterThan(0);

    const results = [];
    for (const row of rows) {
      await this.typeStationQuery(this.trainPage.fromInput, row.invalidInput, false);
      const popularVisible = await this.trainPage.popularStationsHeading
        .waitFor({ state: 'visible', timeout: 5000 })
        .then(() => true)
        .catch(() => false);
      const suggestions = await this.getAllSuggestionTexts();
      const matchedSuggestion = suggestions.some((item) =>
        item.toLowerCase().includes(row.invalidInput.toLowerCase())
      );
      await this.clickSearch();
      await this.page.waitForTimeout(1000);
      results.push({ popularVisible, matchedSuggestion, finalUrl: this.page.url() });
    }
    return results;
  }
}

export { PageActionTrain };
