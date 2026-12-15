import assert from 'node:assert/strict';
import { Given, When, Then } from '@cucumber/cucumber';


Given('user is on ixigo Hotels page', async function () {
  await this.hotelPage.openHotels();
});

When('user searches for Pune', async function () {
  await this.hotelPage.enterDestination('Pune');
  await this.hotelPage.selectSuggestion('Pune');
  await this.hotelPage.clickSearch();
});

Then('hotel results for Pune should be displayed', async function () {
  const opened = await this.hotelPage.isResultsOpen('Pune');
  assert.equal(opened, true);
});

When('user enters {string} and selects suggestion {string}', async function (text, suggestion) {
  await this.hotelPage.enterDestination(text);
  await this.hotelPage.selectSuggestion(suggestion);
});

When('user clicks on search button', async function () {
  await this.hotelPage.clickSearch();
});

Then('results page should open for {string}', async function (city) {
  const opened = await this.hotelPage.isResultsOpen(city);
  assert.equal(opened, true);
});

When('user enters invalid destination {string}', async function (invalidText) {
  await this.hotelPage.enterDestination(invalidText);
});

Then('user should see error message or stay on search page', async function () {
  const resultsOpened = await this.hotelPage.isResultsUrl();
  const hasError = await this.hotelPage.hasErrorMessage();
  const onSearchPage = this.hotelPage.isOnSearchPage();
  assert.equal(resultsOpened, false);
  assert.equal(hasError || onSearchPage, true);
});
