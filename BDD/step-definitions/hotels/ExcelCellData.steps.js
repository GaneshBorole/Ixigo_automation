import assert from 'node:assert/strict';
import { When, Then } from '@cucumber/cucumber';
import { getCellData } from '../../../utils/HotelData.js';

When('user searches hotels using Excel data table', async function (dataTable) {
  const rows = dataTable.hashes();
  this.excelSearchResults = [];

  for (const row of rows) {
    // Close any extra tabs opened by previous rows so each lookup is isolated
    for (const tab of this.context.pages()) {
      if (tab !== this.page) {
        await tab.close();
      }
    }
    this.hotelPage.page = this.page;
    this.propertyPage.page = this.page;

    const excelValue = getCellData(row.fileName, row.sheetName, row.cellRef);
    await this.hotelPage.openHotels();
    await this.hotelPage.enterDestination(excelValue);
    await this.hotelPage.selectSuggestion(excelValue);
    await this.hotelPage.clickSearch();

    const opened =
      (await this.hotelPage.isResultsOpen(excelValue)) ||
      (await this.propertyPage.isResultsOrDetailsOpen());
    this.excelSearchResults.push({ excelValue, opened });
  }
});

Then('all fetched Excel hotel searches should open results', async function () {
  assert.equal(this.excelSearchResults.length > 0, true);
  for (const item of this.excelSearchResults) {
    assert.equal(item.opened, true, `Results did not open for "${item.excelValue}"`);
  }
});
