import { BaseClass } from '../../BaseLibrary/BaseClass.js';
import { HotelFiltersPageObject } from '../PageObject/HotelFiltersPageObject.js';

const RESULTS_URL = /hotels\/search\/result/;

export class HotelFiltersPageAction extends BaseClass {
  constructor(page) {
    super(page);
    this.objects = new HotelFiltersPageObject(page);
  }

  async openResultsPage() {
    const opened = await this.switchToTab(RESULTS_URL, 20000);
    if (!opened) return false;
    this.objects = new HotelFiltersPageObject(this.page);
    await this.waitVisible(this.objects.hotelList, 35000);
    await this.wait(2000);
    return true;
  }

  async toggleBestPriceGuarantee() {
    await this.waitVisible(this.objects.bpgToggle);
    await this.click(this.objects.bpgToggle);
    await this.wait(1500);
  }

  async applyFilter(filterName) {
    const option = this.objects.filterOption(filterName);
    await this.waitVisible(option, 10000);
    await option.scrollIntoViewIfNeeded();
    await this.click(option);
    await this.wait(2000);
  }

  isBpgFilterActive() {
    return this.page.url().includes('MP_BPG');
  }

  async getHotelCardsCount() {
    await this.isVisible(this.objects.hotelCards.first(), 10000);
    return await this.objects.hotelCards.count();
  }
}
