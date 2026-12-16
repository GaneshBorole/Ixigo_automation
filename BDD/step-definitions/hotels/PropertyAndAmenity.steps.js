import assert from 'node:assert/strict';
import { When, Then } from '@cucumber/cucumber';

const But = Then;

When('user searches for Red Fox hotel', async function () {
  await this.propertyPage.searchHotelByName('Red Fox');
});

Then('hotel results or details page should open', async function () {
  const opened = await this.propertyPage.isResultsOrDetailsOpen();
  assert.equal(opened, true);
});

But('hotel results page should not open for {string}', async function (invalidText) {
  const opened = await this.propertyPage.isResultsOpenedFor(invalidText);
  assert.equal(opened, false);
});
