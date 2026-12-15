# Ixigo Automation Framework — Project Summary

## 1. Project Overview & Purpose
Automated end-to-end UI testing framework for **ixigo.com** built on a **3-tier Page Object Model (POM)** with **Cucumber BDD** and **Playwright Test**. It covers **6 scenarios** (`@scenario1` through `@scenario6`) with Positive, Negative, CSV, JSON (+ Data Models), Parameterized (`Scenario Outline`), and Static coverage, alongside cross-browser execution (Chrome, Firefox, Edge, WebKit), configurable parallel workers, automatic pass/fail screenshots, automatic pass/fail video recording, and HTML/JSON reporting.

---

## 2. Tech Stack & Versions
- **Language / Runtime**: JavaScript (Node.js — mixed CommonJS & ESM modules)
- **Package Manager**: npm (`package.json`, `package-lock.json`)
- **Automation Library**: `@playwright/test` `^1.65.2` (built-in Chromium, Firefox, WebKit + local Chrome/Edge channels)
- **BDD Runner**: `@cucumber/cucumber` `^13.3.0`
- **Type Definitions**: `@types/node` `^26.6.11`
- **Rich HTML Reporting**: `multiple-cucumber-html-reporter` `^3.9.2` (declared in `package.json`; install via `npm install` to enable `npm run report:cucumber`)

---

## 3. Full Folder Structure
```text
Ixigo_automation/
├── .github/
│   └── workflows/
│       └── playwright.yml                    # GitHub Actions CI workflow running Playwright cross-browser suite
├── BDD/
│   ├── features/
│   │   ├── flightSearch.feature              # @scenario1 (REQ_Flight_01): Flight Search BDD & data-driven cases
│   │   ├── groupBooking.feature              # @scenario2 (TC_GroupBooking_01): Group Booking nav, form & resilience
│   │   ├── groupBooking02.feature            # @scenario3 (TC_GroupBooking_02): Group Booking 9/10+ passengers
│   │   ├── plan.feature                      # @scenario4 (TC_Plan_01..06): Plan destination discovery & filters
│   │   ├── planTrip.feature                  # @scenario5 (TC_PlanTrip_01): Plan Trip navigation, origin & month search
│   │   └── offers.feature                    # @scenario6 (TC_Offers_01): Offers listing, category tabs & filters
│   ├── Hooks/
│   │   └── hooks.js                          # Cucumber Before/After hooks (browserUtils, screenshots, video, attach)
│   ├── StepDefinitions/
│   │   ├── flightSearchSteps.js              # Step definitions & assertions for @scenario1
│   │   ├── groupBookingSteps.js              # Step definitions & assertions for @scenario2
│   │   ├── groupBooking02Steps.js            # Step definitions & assertions for @scenario3
│   │   ├── planSteps.js                      # Step definitions & assertions for @scenario4
│   │   ├── planTripSteps.js                  # Step definitions & assertions for @scenario5
│   │   └── offersSteps.js                    # Step definitions & assertions for @scenario6
│   └── TestData/
│       ├── scenario1_data.csv / .json        # CSV (12 rows) & JSON (6 records) for @scenario1 (FlightSearchData)
│       ├── scenario2_data.csv / .json        # CSV & JSON datasets for @scenario2 (GroupBookingData)
│       ├── groupbooking02_data.csv / .json   # CSV & JSON datasets for @scenario3 (GroupBooking02Data)
│       ├── plan_data.csv / .json             # CSV & JSON datasets for @scenario4 (PlanData)
│       ├── plantrip_data.csv / .json         # CSV & JSON datasets for @scenario5 (PlanTripData)
│       └── offers_data.csv / .json           # CSV & JSON datasets for @scenario6 (OffersData)
├── Manual/
│   └── TEAM 9 Manual Test Cases.xlsx         # Manual test case workbook
├── reports/
│   ├── index.html                            # Default Cucumber HTML report (plus <browser>-report.html on matrix runs)
│   ├── cucumber-report.json                  # Default Cucumber JSON report (plus <browser>-report.json on matrix runs)
│   ├── screenshots/
│   │   ├── passed/                           # Passed screenshots (<Scenario>_<RowIndex>_PASSED_<Browser>_<ts>.png)
│   │   └── failed/                           # Failed screenshots (<Scenario>_<RowIndex>_FAILED_<Browser>_<ts>.png)
│   └── videos/
│       ├── passed/                           # Passed videos (<Scenario>_<RowIndex>_PASSED_<Browser>_<ts>.webm)
│       ├── failed/                           # Failed videos (<Scenario>_<RowIndex>_FAILED_<Browser>_<ts>.webm)
│       └── temp/                             # Temporary per-worker video recording directories
├── TestData/                                 # Playwright CSV/JSON datasets (flightSearchData.csv/.json, offersData.json, etc.)
├── tests/
│   ├── BaseLibrary/
│   │   └── BaseClass.spec.js                 # Base POM class (page, expect, launchBrowserAndGotoURL, scrollToElement)
│   ├── PageObjects/
│   │   ├── FlightSearchPageObject.spec.js    # Locators for Ixigo Flight Search page
│   │   ├── GroupBookingPageObject.spec.js    # Locators for Ixigo Group Booking links & inquiry form
│   │   ├── OffersPageObject.spec.js          # Locators for Ixigo Offers page
│   │   └── PlanPageObject.spec.js            # Locators for Ixigo Plan page
│   ├── PageActions/
│   │   ├── FlightSearchPageActions.spec.js   # Actions for Flight Search extending FlightSearchPageObject
│   │   ├── GroupBookingPageActions.spec.js   # Actions for Group Booking extending GroupBookingPageObject
│   │   ├── OffersPageActions.spec.js         # Actions for Offers extending OffersPageObject
│   │   └── PlanPageActions.spec.js           # Actions for Plan & Plan Trip extending PlanPageObject
│   └── TestScripts/                          # Playwright *.spec.js test suites (41 tests total)
├── utils/
│   ├── browserUtils.js                       # AsyncLocalStorage-backed thread-safe browser, screenshot & video factory
│   ├── CommonUtils.js                        # JSON/CSV & date helper for Playwright TestScripts (reads root TestData/)
│   ├── ConfigReader.js                       # Reads config.properties and applies env overrides
│   ├── CsvReader.js                          # Reusable RFC-4180 UTF-8 CSV reader
│   ├── DataModels.js                         # POJO-style models for all 6 scenarios
│   ├── GenerateRichReport.js                 # Converts reports/cucumber-report.json into reports/rich-report/
│   ├── JsonReader.js                         # Reusable UTF-8 JSON reader with DataModel hydration & lookup
│   ├── runCrossBrowserBdd.js                 # Runs Cucumber sequentially across browsers with per-browser HTML/JSON reports
│   └── ScreenshotReporter.js                 # Playwright custom reporter saving passed/failed screenshots & videos
├── .gitignore                                # Ignores node_modules and generated reports, screenshots & videos
├── config.properties                         # Central framework configuration
├── cucumber.js                               # Cucumber runner config (BDD/, reports/, parallel)
├── package.json                              # Dependencies and npm run scripts
├── playwright.config.js                      # Playwright config (parallel workers, cross-browser projects, ScreenshotReporter)
├── PROJECT_SUMMARY.md                        # This summary document
└── README.md                                 # Quick-start guide
```

---

## 4. POM Pattern Implementation
1. **Base Library** ([BaseClass.spec.js](file:///d:/Ixigo_automation/tests/BaseLibrary/BaseClass.spec.js)): Holds `this.page` and `this.expect`, plus shared browser utilities (`launchBrowserAndGotoURL`, `closeBrowser`, `scrollToElement`).
2. **Page Objects (`tests/PageObjects/*.spec.js`)**: Extend `BaseClass` and keep locators inside `constructor(page, expect)`.
3. **Page Actions (`tests/PageActions/*.spec.js`)**: Extend Page Objects with reusable UI interactions; assertions live in `BDD/StepDefinitions/*.js` and `tests/TestScripts/*.spec.js`.

---

## 5. All Scenarios Automated (In Order)

| Order | Tag | Feature & Step File | Test Case Sheet Scope | Test Data Files & Model |
|---|---|---|---|---|
| **1** | `@scenario1` | [flightSearch.feature](file:///d:/Ixigo_automation/BDD/features/flightSearch.feature) / [flightSearchSteps.js](file:///d:/Ixigo_automation/BDD/StepDefinitions/flightSearchSteps.js) | `REQ_Flight_01` (`TC_FightSearch_01..07` + CSV batch loops + JSON/Parameterized) | [scenario1_data.csv](file:///d:/Ixigo_automation/BDD/TestData/scenario1_data.csv) & [scenario1_data.json](file:///d:/Ixigo_automation/BDD/TestData/scenario1_data.json) (`FlightSearchData`) |
| **2** | `@scenario2` | [groupBooking.feature](file:///d:/Ixigo_automation/BDD/features/groupBooking.feature) / [groupBookingSteps.js](file:///d:/Ixigo_automation/BDD/StepDefinitions/groupBookingSteps.js) | `TC_GroupBooking_01` | [scenario2_data.csv](file:///d:/Ixigo_automation/BDD/TestData/scenario2_data.csv) & [scenario2_data.json](file:///d:/Ixigo_automation/BDD/TestData/scenario2_data.json) (`GroupBookingData`) |
| **3** | `@scenario3` | [groupBooking02.feature](file:///d:/Ixigo_automation/BDD/features/groupBooking02.feature) / [groupBooking02Steps.js](file:///d:/Ixigo_automation/BDD/StepDefinitions/groupBooking02Steps.js) | `TC_GroupBooking_02` | [groupbooking02_data.csv](file:///d:/Ixigo_automation/BDD/TestData/groupbooking02_data.csv) & [groupbooking02_data.json](file:///d:/Ixigo_automation/BDD/TestData/groupbooking02_data.json) (`GroupBooking02Data`) |
| **4** | `@scenario4` | [plan.feature](file:///d:/Ixigo_automation/BDD/features/plan.feature) / [planSteps.js](file:///d:/Ixigo_automation/BDD/StepDefinitions/planSteps.js) | `TC_Plan_01..06` | [plan_data.csv](file:///d:/Ixigo_automation/BDD/TestData/plan_data.csv) & [plan_data.json](file:///d:/Ixigo_automation/BDD/TestData/plan_data.json) (`PlanData`) |
| **5** | `@scenario5` | [planTrip.feature](file:///d:/Ixigo_automation/BDD/features/planTrip.feature) / [planTripSteps.js](file:///d:/Ixigo_automation/BDD/StepDefinitions/planTripSteps.js) | `TC_PlanTrip_01` | [plantrip_data.csv](file:///d:/Ixigo_automation/BDD/TestData/plantrip_data.csv) & [plantrip_data.json](file:///d:/Ixigo_automation/BDD/TestData/plantrip_data.json) (`PlanTripData`) |
| **6** | `@scenario6` | [offers.feature](file:///d:/Ixigo_automation/BDD/features/offers.feature) / [offersSteps.js](file:///d:/Ixigo_automation/BDD/StepDefinitions/offersSteps.js) | `TC_Offers_01` | [offers_data.csv](file:///d:/Ixigo_automation/BDD/TestData/offers_data.csv) & [offers_data.json](file:///d:/Ixigo_automation/BDD/TestData/offers_data.json) (`OffersData`) |

---

## 6. Cross-Browser, Parallel, Screenshots & Video Implementation
- **Cross-Browser** ([browserUtils.js](file:///d:/Ixigo_automation/utils/browserUtils.js), [playwright.config.js](file:///d:/Ixigo_automation/playwright.config.js), [runCrossBrowserBdd.js](file:///d:/Ixigo_automation/utils/runCrossBrowserBdd.js)): Supports Chrome, Firefox, Edge, Chromium, and WebKit via `config.properties`, `BROWSER` / `BROWSER_MATRIX` env vars, or `npm run test:cucumber:matrix`.
- **Parallel Execution** ([cucumber.js](file:///d:/Ixigo_automation/cucumber.js), [playwright.config.js](file:///d:/Ixigo_automation/playwright.config.js), [browserUtils.js](file:///d:/Ixigo_automation/utils/browserUtils.js)): `parallel=2` in [config.properties](file:///d:/Ixigo_automation/config.properties), isolated via `AsyncLocalStorage` and `reports/videos/temp/<pid>_<ts>_<hex>`.
- **Screenshots & Videos (Pass & Fail)** ([hooks.js](file:///d:/Ixigo_automation/BDD/Hooks/hooks.js), [ScreenshotReporter.js](file:///d:/Ixigo_automation/utils/ScreenshotReporter.js)): Saved into `reports/screenshots/{passed,failed}/` and `reports/videos/{passed,failed}/` and embedded in Cucumber reports.

---

## 7. Run Commands
- **Cross-Browser Matrix (`chrome`, `firefox`, `edge`)**:
  - `npm run test:cucumber:matrix -- --tags "@scenario1 or @scenario2 or @scenario3"`
- **Single Scenario / Tag on One Browser**:
  - `$env:BROWSER="chrome"; npx cucumber-js --tags "@scenario1 and @csv"`
- **Playwright Cross-Browser Suite**:
  - `npx playwright test tests/TestScripts/FlightSearchTestScript.spec.js --headed`

---

## 8. Output Locations
- **Cucumber HTML Reports**: `reports/index.html` (and `reports/chrome-report.html`, `reports/firefox-report.html`, `reports/edge-report.html` during matrix runs)
- **Cucumber JSON Reports**: `reports/cucumber-report.json` (and `reports/<browser>-report.json`)
- **Playwright HTML Report**: `playwright-report/index.html`
- **Screenshots**: `reports/screenshots/passed/` and `reports/screenshots/failed/`
- **Videos**: `reports/videos/passed/` and `reports/videos/failed/`
