import assert from 'node:assert/strict';
import { When, Then } from '@cucumber/cucumber';

const But = Then;

When('user opens rooms and guests popup', async function () {
  await this.roomsPage.openRoomsPopup();
});

When('user increases rooms count to {int}', async function (rooms) {
  await this.roomsPage.setRoomsCount(rooms);
});

Then('rooms count should be {string}', async function (expectedRooms) {
  const actualRooms = await this.roomsPage.getRoomsCount();
  assert.equal(actualRooms, expectedRooms);
});

When('user sets adults count to {int}', async function (adults) {
  await this.roomsPage.setAdultsCount(adults);
});

When('user sets rooms count to {int} and adults count to {int}', async function (rooms, adults) {
  await this.roomsPage.setRoomsCount(rooms);
  await this.roomsPage.setAdultsCount(adults);
});

Then('results page should show {int} rooms and {int} adults', async function (rooms, adults) {
  const matched = await this.roomsPage.isResultsWithGuests(rooms, adults);
  assert.equal(matched, true);
});

When('user tries to decrease rooms count', async function () {
  await this.roomsPage.clickRoomDecrement();
});

But('rooms count should not become {string}', async function (invalidCount) {
  const actualRooms = await this.roomsPage.getRoomsCount();
  assert.notEqual(actualRooms, invalidCount);
  assert.equal(actualRooms, '1');
});
