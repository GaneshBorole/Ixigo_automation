const { expect } = require('@playwright/test');
const { BaseClass } = require('../BaseLibrary/baseclass.js');
const { BusSearchPageObject } = require('../PageObject/pageobject.js');

class BusSearchPageAction extends BaseClass {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);
    this.busPage = new BusSearchPageObject(page);
  }

  async openBusSearchPage() {
    for (let attempt = 1; attempt <= 2; attempt++) {
      await this.navigateTo('/buses');
      await this.page.waitForLoadState('load', { timeout: 15000 }).catch(() => {});
      const ready = (await this.busPage.sourceInput
        .waitFor({ state: 'visible', timeout: 15000 })
        .then(() => true)
        .catch(() => false)) &&
        (await this.busPage.destinationInput
          .waitFor({ state: 'visible', timeout: 5000 })
          .then(() => true)
          .catch(() => false));
      if (ready) {
        break;
      }
      if (attempt === 2) {
        await this.waitForVisible(this.busPage.sourceInput, 15000);
      }
    }
    // Ensure client-side hydration has populated the search form before interacting
    await expect(this.busPage.journeyDateInput).toHaveValue(/\d{2}\/\d{2}\/\d{4}/, { timeout: 15000 });
  }

  async waitForAutocompleteMatch(inputLocator, cityName) {
    const suggestion = this.busPage.suggestionByCity(cityName).first();
    for (let attempt = 1; attempt <= 3; attempt++) {
      const suggestionVisible = await suggestion
        .waitFor({ state: 'visible', timeout: attempt === 1 ? 12000 : 8000 })
        .then(() => true)
        .catch(() => false);
      if (suggestionVisible) return;

      // Re-focus and replace the query; this handles dropped input events while
      // the search widget is hydrating in Firefox/WebKit.
      if (attempt < 3) {
        await inputLocator.focus();
        await inputLocator.fill('');
        await inputLocator.pressSequentially(cityName, { delay: 180 });
        await this.busPage.autoCompleteDropdown.waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
        await this.page.waitForTimeout(attempt * 500);
      }
    }
    throw new Error(`No autocomplete suggestion appeared for "${cityName}" (input value: "${await inputLocator.inputValue().catch(() => '')}").`);
  }

  async pickBestCitySuggestion(inputLocator, cityName) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const exactSuggestion = this.busPage.exactMainCitySuggestion(cityName).first();
        const hasExact = await exactSuggestion
          .waitFor({ state: 'visible', timeout: 2500 })
          .then(() => true)
          .catch(() => false);
        const suggestion = hasExact
          ? exactSuggestion
          : this.busPage.suggestionByCity(cityName).first();
        await this.waitForVisible(suggestion, 10000);
        await suggestion.click({ timeout: 8000 });
        return;
      } catch (err) {
        const currentVal = await inputLocator.inputValue().catch(() => '');
        if (currentVal.toLowerCase().includes(cityName.toLowerCase()) && /\/buses\/?$/.test(this.page.url())) {
          return;
        }
        if (attempt === 2) throw err;
        await this.typeForAutocomplete(inputLocator, cityName);
        await this.waitForAutocompleteMatch(inputLocator, cityName);
      }
    }
  }

  async typeSourceCity(cityName) {
    await this.typeForAutocomplete(this.busPage.sourceInput, cityName);
    await this.waitForAutocompleteMatch(this.busPage.sourceInput, cityName);
  }

  async selectSourceCity(cityName) {
    await this.typeSourceCity(cityName);
    await this.pickBestCitySuggestion(this.busPage.sourceInput, cityName);
    await expect(this.busPage.sourceInput).not.toHaveValue('');
  }

  async typeDestinationCity(cityName) {
    await this.typeForAutocomplete(this.busPage.destinationInput, cityName);
    await this.waitForAutocompleteMatch(this.busPage.destinationInput, cityName);
  }

  async selectDestinationCity(cityName) {
    await this.typeDestinationCity(cityName);
    await this.pickBestCitySuggestion(this.busPage.destinationInput, cityName);
    await expect(this.busPage.destinationInput).not.toHaveValue('');
  }

  async swapCities() {
    await this.clickElement(this.busPage.swapButton);
  }

  async selectTodayOption() {
    await this.clickElement(this.busPage.todayButton);
  }

  async selectTomorrowOption() {
    await this.clickElement(this.busPage.tomorrowButton);
  }

  async openJourneyCalendar() {
    await this.clickElement(this.busPage.journeyDateInput);
    await this.waitForVisible(this.busPage.calendarPopup);
  }

  async clickSearch() {
    await this.waitForVisible(this.busPage.searchButton);
    if (!/\/buses\/?$/.test(this.page.url())) return;
    const dropdownOpen = await this.busPage.autoCompleteDropdown.isVisible().catch(() => false);
    if (dropdownOpen) {
      const validationShown = await Promise.race([
        this.busPage.originErrorMessage.waitFor({ state: 'visible', timeout: 5000 }).then(() => true).catch(() => false),
        this.busPage.destinationErrorMessage.waitFor({ state: 'visible', timeout: 5000 }).then(() => true).catch(() => false),
      ]);
      if (validationShown) return;
    }
    await this.busPage.searchButton.click({ noWaitAfter: true, timeout: 15000 });
  }

  async searchBuses(sourceCity, destinationCity) {
    await this.selectSourceCity(sourceCity);
    await this.selectDestinationCity(destinationCity);
    await this.busPage.autoCompleteDropdown.waitFor({ state: 'hidden', timeout: 2000 }).catch(() => {});
    await this.page.waitForTimeout(150);
    const navigation = this.page.waitForURL(/\/buses\/bus_search\//, { timeout: 30000 });
    await this.clickSearch();
    await navigation.catch(async (error) => {
      if (!/\/buses\/bus_search\//.test(this.page.url())) throw error;
    });
  }
}

module.exports = { BusSearchPageAction };
