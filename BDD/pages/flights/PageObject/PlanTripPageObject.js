import { BaseClass } from "../../BaseLibrary/BaseClass.js";
import { readJsonData } from "../../../../utils/dataReader.js";

export class PlanTripPageObject extends BaseClass {
    /**
     * @param {import('@playwright/test').Page} page
     * @param {import('@playwright/test').expect} expect
     */
    constructor(page, expect) {
        super(page, expect);

        const data = readJsonData('planTripData.json');
        this.planUrl = data.urls.planUrl;
        this.planBaseUrl = data.urls.planBaseUrl;

        // Plan Page Locators
        this.createTripWithAiBtn = page.getByRole('button', { name: 'Create trip with AI', exact: true });
        this.clearAllBtn = page.getByRole('button', { name: 'Clear All', exact: true });
        this.fromField = page.getByText('From', { exact: true }).first();
        this.fromInput = page.locator('input').first();
        this.destinationCards = page.locator('a[href*="/plan/"]');
        this.pageBody = page.locator('body');
    }

    /**
     * Return a filter chip/option by exact visible text.
     * @param {string} filterName
     */
    getFilterOption(filterName) {
        return this.page.getByText(filterName, { exact: true }).first();
    }
}
