import assert from 'node:assert/strict';
import { Given, When, Then } from '@cucumber/cucumber';

const But = Then;

Given('user opens hotel results page for Pune', async function () {
  await this.hotelPage.openHotels();
  await this.hotelPage.enterDestination('Pune');
  await this.hotelPage.selectSuggestion('Pune');
  await this.hotelPage.clickSearch();

  const loaded = await this.filtersPage.openResultsPage();
  // Sync page reference in case results opened in a new tab
  this.page = this.filtersPage.page;
  assert.equal(loaded, true);
});

When('user clicks Best Price Guarantee toggle', async function () {
  await this.filtersPage.toggleBestPriceGuarantee();
});

When('user clicks Best Price Guarantee toggle again', async function () {
  await this.filtersPage.toggleBestPriceGuarantee();
});

Then('Best Price Guarantee filter should be active in URL', async function () {
  assert.equal(this.filtersPage.isBpgFilterActive(), true);
});

When('user selects filter {string}', async function (filterName) {
  await this.filtersPage.applyFilter(filterName);
});

Then('filtered hotel results should be displayed', async function () {
  const count = await this.filtersPage.getHotelCardsCount();
  assert.equal(count > 0, true);
});

But('Best Price Guarantee filter should not be active in URL', async function () {
  assert.equal(this.filtersPage.isBpgFilterActive(), false);
});
