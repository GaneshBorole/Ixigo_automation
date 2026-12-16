import { BaseClass } from "../../BaseLibrary/BaseClass.js";
import { readJsonData } from "../../../../utils/dataReader.js";

export class SpecialFarePageObject extends BaseClass {
    /**
     * @param {import('@playwright/test').Page} page
     * @param {import('@playwright/test').expect} expect
     */
    constructor(page, expect) {
        super(page, expect);

        const data = readJsonData('specialFareData.json');
        this.flightsUrl = data.urls.flightsUrl;

        // Travellers & Class Locators
        this.travellersSelector = page.getByText(/Travellers & Class/i).first();
        this.travellersDoneBtn = page.getByRole('button', { name: 'Done', exact: true });

        // Close popup if present
        this.closeAdPopupBtn = page.locator(
            'button[aria-label*="close" i], [data-testid*="close" i], .ixigo-popup-close, button:has-text("✕"), button:has-text("×")'
        ).first();
    }

    /**
     * Return the clickable chip container for a given Special Fare name.
     * @param {string} fareName
     */
    getSpecialFareChip(fareName) {
        return this.page.getByText(fareName, { exact: true }).first().locator('..');
    }

    /**
     * Return the Children passenger count button inside Travellers popover.
     * @param {string} count
     */
    getChildCountBtn(count) {
        return this.page.locator(`button:text-is("${count}")`).nth(1);
    }

    /**
     * Return the Infants passenger count button inside Travellers popover.
     * @param {string} count
     */
    getInfantCountBtn(count) {
        return this.page.locator(`button:text-is("${count}")`).nth(2);
    }

    /**
     * Return the Cabin Class chip/button inside Travellers popover.
     * @param {string} cabinClass
     */
    getCabinClassOption(cabinClass) {
        return this.page.getByText(cabinClass, { exact: true }).first();
    }
}
