# Akash Train Automation (Playwright + Cucumber BDD)

Hybrid Page Object Model (POM) + Data-Driven test automation framework for **ixigo Trains**, supporting both **Playwright Test Runner** and **Cucumber BDD** across **Chrome**, **Firefox**, and **Edge**.

## Project Structure

- `BDD/features/` — Gherkin `.feature` files (`TrainSearch`, `TrainDate`, `SeatAvailability`, `TrainByName`, `PNRStatus`), including Excel/JSON paths and `| file | sheet | cell |` DataTables.
- `BDD/StepDefinitions/` — Step definitions mapping Gherkin steps to `tests/PageAction/` methods.
- `BDD/Hooks/hooks.js` — Browser lifecycle (`Before`, `AfterStep`, `After`, `AfterAll`), auto-recovery, screenshots, `.webm` video recording, and custom HTML report generation.
- `tests/BaseClass/BaseClass.js` — Shared Playwright interaction helpers (`navigateTo`, `clickElement`, `clickAndWaitForUrl`, `typeSequentially`, `clearInput`).
- `tests/PageObject/` — UI locators per module.
- `tests/PageAction/` — Reusable user flows per module.
- `tests/TestScript/` — Playwright test specs reading data paths dynamically from `BDD/features/*.feature`.
- `tests/Utils/` — `dataReader.js` (Excel, JSON, cell & feature-file DataTable reader), `customReportGenerator.js`, and `playwrightCustomReporter.js`.
- `testData/` — `.xlsx` (multi-sheet) and `.json` test data files.
- `reports/` & `playwright-report/` — Generated HTML reports, failed-only HTML reports, screenshots, and videos.

## Run Commands

### Cucumber BDD
- Chrome (skip `@RequiresRealPNR`):
  `node ./node_modules/@cucumber/cucumber/bin/cucumber.js -p chrome --tags "not @RequiresRealPNR"`
- Firefox / Edge (skip `@RequiresRealPNR`):
  `npm.cmd run test:bdd:firefox -- --tags "not @RequiresRealPNR"`
  `npm.cmd run test:bdd:edge -- --tags "not @RequiresRealPNR"`
- Cross-browser parallel (3 browsers):
  `node run-bdd.js --mode=parallel --tags "not @RequiresRealPNR"`
- Cross-browser sequential (3 browsers):
  `node run-bdd.js --mode=sequential --tags "not @RequiresRealPNR"`

### Playwright
- Chrome (headed): `npm.cmd test`
- All 3 browsers sequential: `npm.cmd run test:all-browsers`
- All 3 browsers parallel: `npm.cmd run test:all-browsers:parallel`

## Reports Generated
- BDD Full & Failed-Only Reports: `reports/custom-<browser>-report.html` & `reports/failed-<browser>-report.html`
- Playwright Full & Failed-Only Reports: `playwright-report/custom-playwright-report.html` & `playwright-report/failed-playwright-report.html`
