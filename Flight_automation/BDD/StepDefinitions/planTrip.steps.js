import { Given, When, Then } from '@cucumber/cucumber';
import { readJsonData, readExcelSheet, readExcelConfig, readExcelCell } from '../../TestData/dataReader.js';

const But = Then;

Given('the user is on the ixigo Plan page', async function () {
    await this.planTrip.openPlanPage();
});

When('the user clicks the first destination card on the Plan page', async function () {
    await this.planTrip.openFirstDestinationCard();
});

When('the user enters invalid origin values in the From field from the data table:', async function (dataTable) {
    for (const row of dataTable.hashes()) {
        await this.planTrip.enterInvalidFromText(row.invalidOrigin);
    }
});

When('the user enters invalid origin values from Excel cells in the data table:', async function (dataTable) {
    for (const row of dataTable.hashes()) {
        const invalidOrigin = readExcelCell(row.fileName, row.sheetName, row.cellRef);
        await this.planTrip.enterInvalidFromText(invalidOrigin);
    }
});

When('the user enters invalid origin values from Excel file {string} using sheets and cells:', async function (fileName, dataTable) {
    for (const row of dataTable.hashes()) {
        const invalidOrigin = readExcelCell(fileName, row.sheetName, row.cellRef);
        await this.planTrip.enterInvalidFromText(invalidOrigin);
    }
});

When('the user opens invalid Plan destination slugs from the data table:', async function (dataTable) {
    this.invalidPlanResults = [];
    for (const row of dataTable.hashes()) {
        await this.planTrip.openInvalidPlanSlug(row.invalidSlug);
        const bodyText = await this.planTrip.pageBody.innerText();
        const title = await this.page.title();
        this.invalidPlanResults.push({
            slug: row.invalidSlug,
            url: this.page.url(),
            bodyLength: bodyText.trim().length,
            title,
        });
    }
});

Then('the Plan page title should match the expected title from Excel sheet {string}', async function (sheetName) {
    const config = readExcelConfig(sheetName, 'planTripData.xlsx');
    await this.expect(this.page).toHaveTitle(config.planTitle);
});

Then('the Plan page title should match the expected title from Excel test data', async function () {
    const config = readExcelConfig('PlanConfig', 'planTripData.xlsx');
    await this.expect(this.page).toHaveTitle(config.planTitle);
});

Then('the Create trip with AI and Clear All controls should be visible', async function () {
    await this.expect(this.planTrip.createTripWithAiBtn).toBeVisible({ timeout: 10000 });
    await this.expect(this.planTrip.clearAllBtn).toBeVisible({ timeout: 10000 });
});

Then('applying each filter from Excel sheet {string} should display destination cards', async function (sheetName) {
    const filters = readExcelSheet(sheetName, 'planTripData.xlsx');
    this.expect(filters.length).toBeGreaterThan(0);
    for (const row of filters) {
        await this.planTrip.applyFilterAndVerifyCards(row.name);
        await this.planTrip.clearAllFilters();
    }
});

Then('applying filters from Excel cells in the data table should display destination cards:', async function (dataTable) {
    for (const row of dataTable.hashes()) {
        const filterName = readExcelCell(row.fileName, row.sheetName, row.cellRef);
        await this.planTrip.applyFilterAndVerifyCards(filterName);
        await this.planTrip.clearAllFilters();
    }
});

Then('applying filters from Excel file {string} using sheets and cells should display destination cards:', async function (fileName, dataTable) {
    for (const row of dataTable.hashes()) {
        const filterName = readExcelCell(fileName, row.sheetName, row.cellRef);
        await this.planTrip.applyFilterAndVerifyCards(filterName);
        await this.planTrip.clearAllFilters();
    }
});

Then('clicking Clear All should keep destination cards visible', async function () {
    await this.planTrip.clearAllFilters();
    const count = await this.planTrip.destinationCards.count();
    this.expect(count).toBeGreaterThan(0);
});

Then('the user should be navigated to the destination plan URL', async function () {
    const { expected } = readJsonData('planTripData.json');
    await this.expect(this.page).toHaveURL(new RegExp(`${expected.planUrlRegex}\\/.+`));
});

But('the Plan page should stay open and responsive', async function () {
    const { expected } = readJsonData('planTripData.json');
    await this.expect(this.page).toHaveURL(new RegExp(expected.planUrlRegex));
    await this.expect(this.planTrip.pageBody).toBeVisible();
});

But('each invalid Plan URL should load rendered content without server errors', async function () {
    const { expected } = readJsonData('planTripData.json');
    this.expect(this.invalidPlanResults.length).toBeGreaterThan(0);
    for (const result of this.invalidPlanResults) {
        this.expect(result.url).toMatch(new RegExp(expected.planUrlRegex));
        this.expect(result.bodyLength, `Empty body for ${result.slug}`).toBeGreaterThan(0);
        this.expect(result.title).not.toMatch(/500|404|Error/i);
    }
});
