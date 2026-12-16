export class HotelSortPageObject {
  constructor(page) {
    this.page = page;
    this.sortDropdown = page.getByText('Sort by:', { exact: false }).first();
    this.hotelCards = page.getByTestId('hotel-card');
    this.destinationInput = page.getByTestId('location-input-web');
    this.searchBtn = page.getByTestId('search-hotels');
  }

  sortOption(optionText) {
    return this.page.getByText(optionText, { exact: false }).filter({ visible: true }).first();
  }
}
