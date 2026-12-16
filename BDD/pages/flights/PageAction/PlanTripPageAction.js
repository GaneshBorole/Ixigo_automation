import { PlanTripPageObject } from "../PageObject/PlanTripPageObject.js";

export class PlanTripPageAction extends PlanTripPageObject {
    /**
     * @param {import('@playwright/test').Page} page
     * @param {import('@playwright/test').expect} expect
     */
    constructor(page, expect) {
        super(page, expect);
    }

    async openPlanPage() {
        await this.launchbrowserandgotourl(this.planUrl);
        await this.page.waitForLoadState('load', { timeout: 15000 }).catch(() => {});
        const loaded = await this.destinationCards.first().isVisible({ timeout: 15000 }).catch(() => false);
        if (!loaded) {
            await this.page.reload({ waitUntil: 'domcontentloaded', timeout: 60000 });
        }
        await this.expect(this.destinationCards.first()).toBeVisible({ timeout: 20000 });
    }

    async applyFilterAndVerifyCards(filterName) {
        const filter = this.getFilterOption(filterName);
        await filter.scrollIntoViewIfNeeded();
        await this.expect(filter).toBeVisible({ timeout: 10000 });
        await filter.click();
        await this.page.waitForTimeout(800);
        await this.expect(async () => {
            const count = await this.destinationCards.count();
            this.expect(count, `Expected destination cards for filter "${filterName}"`).toBeGreaterThan(0);
        }).toPass({ timeout: 15000 });
    }

    async clearAllFilters() {
        await this.clearAllBtn.scrollIntoViewIfNeeded();
        await this.expect(this.clearAllBtn).toBeVisible({ timeout: 10000 });
        await this.clearAllBtn.click();
        await this.page.waitForTimeout(500);
        await this.expect(async () => {
            const count = await this.destinationCards.count();
            this.expect(count).toBeGreaterThan(0);
        }).toPass({ timeout: 15000 });
    }

    async openFirstDestinationCard() {
        const firstCard = this.destinationCards.first();
        await this.expect(firstCard).toBeVisible({ timeout: 10000 });
        await Promise.all([
            this.page.waitForURL(/ixigo\.com\/plan\/.+/, {
                waitUntil: 'domcontentloaded',
                timeout: 30000
            }),
            firstCard.click()
        ]);
    }

    async enterInvalidFromText(invalidText) {
        if (!(await this.fromInput.isVisible().catch(() => false))) {
            await this.fromField.click();
            await this.expect(this.fromInput).toBeVisible({ timeout: 10000 });
        }
        await this.fromInput.fill(invalidText);
        await this.page.waitForTimeout(500);
    }

    async openInvalidPlanSlug(slug) {
        await this.launchbrowserandgotourl(`${this.planBaseUrl}/${encodeURIComponent(slug)}`);
    }
}
