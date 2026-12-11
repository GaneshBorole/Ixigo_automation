import { test, expect } from "@playwright/test";
import { SpecialFarePageAction } from "../PageAction/SpecialFarePageAction.js";
import { readJsonData, readExcelSheet } from "../../TestData/dataReader.js";

const specialFareJson = readJsonData('specialFareData.json');
const fareOptionsExcel = readExcelSheet('FareOptions', 'specialFareData.xlsx');
const fareRulesExcel = readExcelSheet('FareRules', 'specialFareData.xlsx')[0];

test.describe('TS_SpecialFare_01 - Special Fare Discounts & Eligibility', () => {
    let specialFare;

    test.beforeEach(async ({ page }) => {
        specialFare = new SpecialFarePageAction(page, expect);
        await specialFare.openFlightsPage();
    });

    // TC_41..TC_44 (Positive, Data-Driven from TestData/specialFareData.xlsx -> FareOptions)
    for (const fareRow of fareOptionsExcel) {
        test(`TC_41 - Verify user can select "${fareRow.name}" special fare`, async () => {
            await specialFare.selectSpecialFare(fareRow.name);
            await specialFare.verifySpecialFareSelected(fareRow.name);
        });
    }

    // TC_45 (Positive)
    test('TC_45 - Verify user can deselect active special fare and return to Regular fare', async () => {
        const fareName = specialFareJson.switchFares.initial;
        await specialFare.selectSpecialFare(fareName);
        await specialFare.verifySpecialFareSelected(fareName);

        await specialFare.deselectSpecialFare(fareName);
        await specialFare.verifySpecialFareNotSelected(fareName);
    });

    // TC_46 (Positive)
    test('TC_46 - Verify selecting another special fare deselects the earlier one', async () => {
        await specialFare.selectSpecialFare(fareRulesExcel.initialFare);
        await specialFare.verifySpecialFareSelected(fareRulesExcel.initialFare);

        await specialFare.selectSpecialFare(fareRulesExcel.nextFare);
        await specialFare.verifySpecialFareSelected(fareRulesExcel.nextFare);
        await specialFare.verifySpecialFareNotSelected(fareRulesExcel.initialFare);
    });

    // TC_35 (Positive, Data-Driven from TestData/specialFareData.json -> cabinClasses)
    test('TC_35 - Verify Cabin Class selection updates Travellers & Class summary', async () => {
        for (const row of specialFareJson.cabinClasses) {
            await specialFare.selectCabinClassAndVerify(row.cabinClass, row.expectedSummary);
        }
    });

    // TC_48 (Negative, Data-Driven across all disabled fares when Child is selected)
    test('TC_48 - Verify Child passengers disable all Special Fare options', async () => {
        await specialFare.selectChildPassengers(String(fareRulesExcel.childCount));
        for (const fareName of specialFareJson.childRestriction.disabledFares) {
            await specialFare.verifySpecialFareDisabled(fareName);
        }
    });

    // TC_40 (Negative)
    test('TC_40 - Verify Infants count cannot exceed Adults count in Travellers & Class', async () => {
        await specialFare.openTravellersPopover();
        for (const infantCount of specialFareJson.infantLimit.disabledCounts) {
            await specialFare.verifyInfantOptionDisabled(infantCount);
        }
    });
});
