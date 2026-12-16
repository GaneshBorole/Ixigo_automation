import { SpecialFarePageObject } from "../PageObject/SpecialFarePageObject.js";

export class SpecialFarePageAction extends SpecialFarePageObject {
    /**
     * @param {import('@playwright/test').Page} page
     * @param {import('@playwright/test').expect} expect
     */
    constructor(page, expect) {
        super(page, expect);
    }

    async openFlightsPage() {
        await this.launchbrowserandgotourl(this.flightsUrl);
        await this.page.waitForLoadState('load', { timeout: 15000 }).catch(() => {});
        try {
            if (await this.closeAdPopupBtn.isVisible({ timeout: 1500 })) {
                await this.closeAdPopupBtn.click({ force: true });
            }
        } catch (e) {
            // No popup appeared
        }
        await this.page.keyboard.press('Escape');
    }

    async selectSpecialFare(fareName) {
        const chip = this.getSpecialFareChip(fareName);
        await this.expect(async () => {
            await this.expect(chip).toBeVisible({ timeout: 3000 });
            const cls = (await chip.getAttribute('class')) || '';
            if (!cls.includes('bg-selection-solid')) {
                await chip.click();
            }
            await this.expect(chip).toHaveClass(/bg-selection-solid/, { timeout: 1500 });
        }).toPass({ timeout: 15000 });
    }

    async deselectSpecialFare(fareName) {
        const chip = this.getSpecialFareChip(fareName);
        await chip.click();
    }

    async verifySpecialFareSelected(fareName) {
        const chip = this.getSpecialFareChip(fareName);
        await this.expect(chip).toHaveClass(/bg-selection-solid/);
    }

    async verifySpecialFareNotSelected(fareName) {
        const chip = this.getSpecialFareChip(fareName);
        await this.expect(chip).not.toHaveClass(/bg-selection-solid/);
    }

    async openTravellersPopover() {
        const childBtn = this.getChildCountBtn('1');
        await this.expect(async () => {
            if (!(await childBtn.isVisible().catch(() => false))) {
                await this.travellersSelector.click();
            }
            await this.expect(childBtn).toBeVisible({ timeout: 1500 });
        }).toPass({ timeout: 15000 });
    }

    async selectChildPassengers(count) {
        await this.openTravellersPopover();
        const childBtn = this.getChildCountBtn(count);
        await childBtn.click();
        if (await this.travellersDoneBtn.isVisible().catch(() => false)) {
            await this.travellersDoneBtn.click();
        }
    }

    async selectCabinClassAndVerify(cabinClass, expectedSummary) {
        await this.openTravellersPopover();
        const option = this.getCabinClassOption(cabinClass);
        await this.expect(option).toBeVisible({ timeout: 10000 });
        await option.click();
        if (await this.travellersDoneBtn.isVisible().catch(() => false)) {
            await this.travellersDoneBtn.click();
        }
        await this.expect(this.page.getByText(expectedSummary).first()).toBeVisible({ timeout: 10000 });
    }

    async verifySpecialFareDisabled(fareName) {
        const chip = this.getSpecialFareChip(fareName);
        await this.expect(chip).toHaveClass(/cursor-not-allowed|text-disabled/);
        await chip.click({ force: true });
        await this.expect(chip).not.toHaveClass(/bg-selection-solid/);
    }

    async verifyInfantOptionDisabled(infantCount) {
        const infantBtn = this.getInfantCountBtn(infantCount);
        await this.expect(infantBtn).toBeVisible({ timeout: 10000 });
        await this.expect(infantBtn).toHaveClass(/text-disabled/);
    }
}
