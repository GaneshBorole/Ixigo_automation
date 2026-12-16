import { BaseClass } from '../../BaseLibrary/BaseClass.js';
import { HotelSortPageObject } from '../PageObject/HotelSortPageObject.js';

export class HotelSortPageAction extends BaseClass {
  constructor(page) {
    super(page);
    this.objects = new HotelSortPageObject(page);
  }

  refreshPage(page) {
    this.page = page;
    this.objects = new HotelSortPageObject(page);
  }

  async selectSortOption(optionText) {
    await this.waitVisible(this.objects.sortDropdown, 10000);
    await this.click(this.objects.sortDropdown);
    await this.wait(800);

    const option = this.objects.sortOption(optionText);
    await this.waitVisible(option, 8000);
    await this.click(option);
    await this.wait(2000);
  }

  async hasHotelCards() {
    await this.isVisible(this.objects.hotelCards.first(), 10000);
    return (await this.objects.hotelCards.count()) > 0;
  }

  async enterDestinationOnResults(text) {
    await this.waitVisible(this.objects.destinationInput, 10000);
    await this.objects.destinationInput.fill('');
    await this.typeSlowly(this.objects.destinationInput, text);
    await this.wait(1000);
  }

  async clickSearchOnResults() {
    await this.tryClick(this.objects.searchBtn);
    await this.wait(1500);
  }

  isUrlMatchingQuery(text) {
    const url = decodeURIComponent(this.page.url()).toLowerCase();
    return url.includes(`query=${text.toLowerCase()}`);
  }
}
