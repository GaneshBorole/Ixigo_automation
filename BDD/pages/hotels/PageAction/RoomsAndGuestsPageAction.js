import { BaseClass } from '../../BaseLibrary/BaseClass.js';
import { RoomsAndGuestsPageObject } from '../PageObject/RoomsAndGuestsPageObject.js';

const RESULTS_URL = /hotels\/search\/result/;

export class RoomsAndGuestsPageAction extends BaseClass {
  constructor(page) {
    super(page);
    this.objects = new RoomsAndGuestsPageObject(page);
  }

  async openRoomsPopup() {
    await this.waitVisible(this.objects.roomsGuestsBtn);
    await this.click(this.objects.roomsGuestsBtn);
    await this.waitVisible(this.objects.roomsValue);
  }

  async setRoomsCount(targetRooms) {
    const current = Number(await this.objects.roomsValue.innerText());
    for (let i = current; i < targetRooms; i++) {
      await this.click(this.objects.roomIncrement);
    }
    for (let i = current; i > targetRooms; i--) {
      await this.click(this.objects.roomDecrement);
    }
  }

  async setAdultsCount(targetAdults) {
    const current = Number(await this.objects.adultsValue.innerText());
    for (let i = current; i < targetAdults; i++) {
      await this.click(this.objects.adultIncrement);
    }
    for (let i = current; i > targetAdults; i--) {
      await this.click(this.objects.adultDecrement);
    }
  }

  async clickRoomDecrement() {
    await this.tryClick(this.objects.roomDecrement);
    await this.wait(500);
  }

  async getRoomsCount() {
    return (await this.objects.roomsValue.innerText()).trim();
  }

  async getAdultsCount() {
    return (await this.objects.adultsValue.innerText()).trim();
  }

  async isResultsWithGuests(rooms, adults) {
    const opened = await this.switchToTab(RESULTS_URL, 15000);
    if (!opened) return false;
    const url = this.page.url();
    return url.includes(`roomCount=${rooms}`) && url.includes(`adultCount=${adults}`);
  }
}
