import { test, expect } from "@playwright/test";
import { PlanTripPageAction } from "../PageAction/PlanTripPageAction.js";
import { readJsonData, readExcelSheet, readExcelConfig } from "../../TestData/dataReader.js";

const planJson = readJsonData('planTripData.json');
const planFiltersExcel = readExcelSheet('Filters', 'planTripData.xlsx');
const planConfigExcel = readExcelConfig('planTripData.xlsx');

test.describe('TC_PlanTrip_01 - Trip Planner Access, Filters & Validation', () => {
    let planTrip;

    test.beforeEach(async ({ page }) => {
        planTrip = new PlanTripPageAction(page, expect);
    });

    // Positive: Page title & primary controls
    test('TC_32 - Verify Plan page loads with expected title and controls', async ({ page }) => {
        await planTrip.openPlanPage();
        await expect(page).toHaveTitle(planConfigExcel.planTitle);
        await expect(planTrip.createTripWithAiBtn).toBeVisible();
        await expect(planTrip.clearAllBtn).toBeVisible();
    });

    // Positive (Data-Driven from Excel): Filters & Clear All
    test('TC_40 - Verify destination filters from Excel display cards and Clear All resets', async () => {
        await planTrip.openPlanPage();
        for (const row of planFiltersExcel) {
            await planTrip.applyFilterAndVerifyCards(row.name);
            await planTrip.clearAllFilters();
        }
        expect(await planTrip.destinationCards.count()).toBeGreaterThan(0);
    });

    // Positive: Clicking destination card
    test('TC_37 - Verify clicking a destination card opens the destination detail plan page', async ({ page }) => {
        await planTrip.openPlanPage();
        await planTrip.openFirstDestinationCard();
        await expect(page).toHaveURL(new RegExp(`${planJson.expected.planUrlRegex}\\/.+`));
    });

    // Negative: Invalid text in From field
    for (const badOrigin of planJson.invalidFromInputs) {
        test(`TC_39 - Verify invalid From input "${badOrigin}" does not crash the Plan page`, async ({ page }) => {
            await planTrip.openPlanPage();
            await planTrip.enterInvalidFromText(badOrigin);
            await expect(page).toHaveURL(new RegExp(planJson.expected.planUrlRegex));
            await expect(planTrip.pageBody).toBeVisible();
        });
    }

    // Negative: Invalid destination URL slugs
    for (const badSlug of planJson.invalidSlugs) {
        test(`TC_49 - Verify invalid Plan slug "${badSlug}" redirects safely without crash`, async ({ page }) => {
            await planTrip.openInvalidPlanSlug(badSlug);
            await expect(page).toHaveURL(new RegExp(planJson.expected.planUrlRegex));
            const bodyText = await planTrip.pageBody.innerText();
            expect(bodyText.trim().length).toBeGreaterThan(0);
        });
    }
});
