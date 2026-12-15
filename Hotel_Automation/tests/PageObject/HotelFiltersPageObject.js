export class HotelFiltersPageObject {
  constructor(page) {
    this.page = page;
    this.hotelList = page.getByTestId('hotel-list');
    this.hotelCards = page.getByTestId('hotel-card');
    this.bpgToggle = page.getByTestId('bpg-toggle-switch');
  }

  filterOption(label) {
    return this.page.getByText(label, { exact: false }).filter({ visible: true }).first();
  }
}
