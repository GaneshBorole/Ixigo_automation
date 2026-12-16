import { BaseClass } from '../../BaseLibrary/BaseClass.js';
import { HotelSearchPageObject } from '../PageObject/HotelSearchPageObject.js';

const ERROR_PATTERN = /oops|edit your query|please enter|no results|no hotels found/i;
const RESULTS_URL = /hotels\/search\/result/;

export class HotelSearchPageAction extends BaseClass {
  constructor(page) {
    super(page);
    this.objects = new HotelSearchPageObject(page);
  }

  async openHotels() {
    await this.openUrl('https://www.ixigo.com/hotels');
    await this.waitVisible(this.objects.destinationInput);
    await this.wait(500);
  }

  async enterDestination(text) {
    await this.typeSlowly(this.objects.destinationInput, text);
    await this.wait(1500);
  }

  async selectSuggestion(text) {
    const item = this.objects.suggestion(text);
    await this.waitVisible(item, 15000);
    await this.click(item);
  }

  async clickSearch() {
    await this.tryClick(this.objects.searchBtn);
    await this.wait(1500);
  }

  async isResultsOpen(city) {
    const opened = await this.switchToTab(RESULTS_URL, 15000);
    if (!opened) return false;

    if (await this.isVisible(this.objects.resultsHeading(this.page, city), 8000)) {
      return true;
    }

    const url = decodeURIComponent(this.page.url()).toLowerCase();
    return url.includes(`locationname=${city.toLowerCase()}`);
  }

  async hasErrorMessage() {
    return await this.hasTextInTabs(ERROR_PATTERN, 3000);
  }

  isOnSearchPage() {
    return /\/hotels\/?(\?.*)?$/.test(this.page.url());
  }

  async isResultsUrl() {
    return await this.switchToTab(RESULTS_URL, 2000);
  }
}
