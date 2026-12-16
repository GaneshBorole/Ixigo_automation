export class RoomsAndGuestsPageObject {
  constructor(page) {
    this.page = page;
    this.roomsGuestsBtn = page.getByText('Rooms & Guests').first();
    this.roomIncrement = page.getByTestId('room-increment');
    this.roomDecrement = page.getByTestId('room-decrement');
    this.adultIncrement = page.getByTestId('adult-increment');
    this.adultDecrement = page.getByTestId('adult-decrement');
    this.childIncrement = page.getByTestId('counter-increment-children');
    this.roomsValue = page.getByTestId('counter-input').nth(0);
    this.adultsValue = page.getByTestId('counter-input').nth(1);
    this.childrenValue = page.getByTestId('counter-input').nth(2);
  }
}
