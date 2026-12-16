import assert from 'node:assert/strict';
import { When, Then } from '@cucumber/cucumber';

const But = Then;

When('user selects sort option High to Low', async function () {
  this.sortPage.refreshPage(this.page);
  await this.sortPage.selectSortOption('High to Low');
});

When('user selects sort option {string}', async function (optionText) {
  this.sortPage.refreshPage(this.page);
  await this.sortPage.selectSortOption(optionText);
});

Then('sorted hotel results should be displayed', async function () {
  this.sortPage.refreshPage(this.page);
  const hasCards = await this.sortPage.hasHotelCards();
  assert.equal(hasCards, true);
});

When('user enters {string} in destination box on results page', async function (text) {
  this.sortPage.refreshPage(this.page);
  await this.sortPage.enterDestinationOnResults(text);
});

When('user clicks search button on results page', async function () {
  this.sortPage.refreshPage(this.page);
  await this.sortPage.clickSearchOnResults();
});

But('results page should not open for {string}', async function (invalidText) {
  this.sortPage.refreshPage(this.page);
  assert.equal(this.sortPage.isUrlMatchingQuery(invalidText), false);
});
