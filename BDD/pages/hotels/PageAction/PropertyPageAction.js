import { BaseClass } from '../../BaseLibrary/BaseClass.js';
import { PropertyPageObject } from '../PageObject/PropertyPageObject.js';

const RESULTS_OR_DETAILS_URL = /hotels\/search\/result|hotels\/\d+\/details/;

export class PropertyPageAction extends BaseClass {
  constructor(page) {
    super(page);
    this.objects = new PropertyPageObject(page);
  }

  async searchHotelByName(hotelName) {
    await this.typeSlowly(this.objects.destinationInput, hotelName);
    await this.wait(1500);
    const item = this.objects.suggestion(hotelName);
    await this.waitVisible(item, 15000);
    await this.click(item);
    await this.tryClick(this.objects.searchBtn);
    await this.wait(1500);
  }

  async isResultsOrDetailsOpen() {
    return await this.switchToTab(RESULTS_OR_DETAILS_URL, 15000);
  }

  async isResultsOpenedFor(text) {
    const opened = await this.switchToTab(RESULTS_OR_DETAILS_URL, 2000);
    if (!opened) return false;
    const url = decodeURIComponent(this.page.url()).toLowerCase();
    return url.includes(text.toLowerCase());
  }
}
