export class HotelSearchPageObject {
  constructor(page) {
    this.page = page;
    this.destinationInput = page.getByTestId('location-input-web');
    this.searchBtn = page.getByTestId('search-hotels');
  }

  suggestion(text) {
    return this.page.getByText(text, { exact: false }).filter({ visible: true }).first();
  }

  resultsHeading(page, city) {
    return page
      .getByTestId('hotel-list')
      .getByRole('heading', { name: new RegExp(`hotels in ${city}`, 'i') })
      .first();
  }
}
