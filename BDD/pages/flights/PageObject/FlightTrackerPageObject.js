import { BaseClass } from "../../BaseLibrary/BaseClass.js";
import { readJsonData } from "../../../../utils/dataReader.js";

export class FlightTrackerPageObject extends BaseClass {
    /**
     * @param {import('@playwright/test').Page} page
     * @param {import('@playwright/test').expect} expect
     */
    constructor(page, expect) {
        super(page, expect);

        const data = readJsonData('flightTrackerData.json');
        this.flightStatusUrl = data.urls.flightStatusUrl;

        // Flight Tracker Tab & Form Locators
        this.flightNoTabBtn = page.getByRole('button', { name: 'Flight No.', exact: true });
        this.routeTabBtn = page.getByRole('button', { name: 'Route', exact: true });
        this.scheduledTabBtn = page.getByRole('button', { name: 'Scheduled', exact: true });
        this.searchBtn = page.getByRole('button', { name: 'Search', exact: true });
        this.allInputs = page.locator('input');
        this.departureInput = page.locator('input').first();
        this.arrivalInput = page.locator('input').nth(1);
    }

    /**
     * Return a tab button by visible name.
     * @param {string} tabName
     */
    getTabButton(tabName) {
        return this.page.getByRole('button', { name: tabName, exact: true });
    }

    /**
     * Return a link matching exact visible text on the Flight Tracker page.
     * @param {string} linkText
     */
    getExactLink(linkText) {
        return this.page.locator('a', {
            hasText: new RegExp(`^${linkText}$`)
        }).first();
    }
}
