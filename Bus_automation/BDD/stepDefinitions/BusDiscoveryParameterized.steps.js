// BDD/stepDefinitions/BusDiscoveryParameterized.steps.js
const { Given, When, Then } = require('@cucumber/cucumber');
const { expect: baseExpect } = require('@playwright/test');
const { loadTestData } = require('./dataReader.js');

const expect = baseExpect.configure({ timeout: 15000 });

const SHEET_NAME = 'BusDiscovery';
const {
  jsonData: discoveryJsonData,
  getExcelRow: getDiscoveryRow,
} = loadTestData({
  jsonFile: 'busDiscoveryData.json',
  excelFile: 'busDiscoveryData.xlsx',
  sheetName: SHEET_NAME,
});

Given('the user navigates to the bus results page for discovery test case {string}', async function (testCaseId) {
  const { sourceCity, destinationCity } = getDiscoveryRow(testCaseId);
  await this.busDiscoveryAction.openBusResultsPage(sourceCity, destinationCity);
  this.initialDiscoveryCount = await this.busDiscoveryAction.getResultsCount();
});

When('the user selects departure time filter using Excel row {string}', async function (testCaseId) {
  const { slotLabel } = getDiscoveryRow(testCaseId);
  await this.busDiscoveryAction.selectDepartureTimeSlot(slotLabel);
});

Then('all displayed buses should depart within the time window for {string} from JSON', async function (testCaseId) {
  const tcConfig = discoveryJsonData.testCases[testCaseId];
  const count = await this.busDiscoveryAction.getResultsCount();
  expect(count).toBeGreaterThan(0);

  const minutes = await this.busDiscoveryAction.getDisplayedDepartureMinutes();
  expect(minutes.length).toBeGreaterThan(0);
  for (const m of minutes) {
    expect(m).toBeGreaterThanOrEqual(Number(tcConfig.startMinute));
    expect(m).toBeLessThanOrEqual(Number(tcConfig.endMinute));
  }
});

When('the user selects the popular filter tab and option using Excel row {string}', async function (testCaseId) {
  const { tabName, pillIndex } = getDiscoveryRow(testCaseId);
  await this.busDiscoveryAction.selectPopularTab(tabName);
  this.selectedPill = await this.busDiscoveryAction.selectPopularFilterPill(Number(pillIndex));
});

When('the user selects an operator available in the current results using Excel row {string}', async function (testCaseId) {
  const { tabName } = getDiscoveryRow(testCaseId);
  await this.busDiscoveryAction.selectPopularTab(tabName);

  const currentOperators = await this.busDiscoveryAction.getDisplayedOperators(50);
  const pillLabels = await this.busDiscoveryAction.getPopularFilterPillTexts();
  const normalize = (value) => value.toLowerCase().replace(/\.\.\.$/, '').split('(')[0].replace(/\s+/g, ' ').trim();
  const matchingIndex = pillLabels.findIndex((label) => {
    const normalizedLabel = normalize(label);
    return normalizedLabel.length > 0 && currentOperators.some((operator) => {
      const normalizedOperator = normalize(operator);
      return normalizedOperator.includes(normalizedLabel) || normalizedLabel.includes(normalizedOperator);
    });
  });

  if (matchingIndex < 0) {
    throw new Error(`No operator filter matches the operators currently shown: ${currentOperators.join(', ')}`);
  }
  this.selectedPill = await this.busDiscoveryAction.selectPopularFilterPill(matchingIndex);
});

Then('the selected popular filter pill should be active and Clear All enabled', async function () {
  expect(this.selectedPill.cleanText.length).toBeGreaterThan(0);
  await expect(this.selectedPill.pill).toHaveClass(/\bactive\b/);
  await expect(this.busDiscoveryAction.discoveryPage.clearAllButton).toBeEnabled();
});

Then('the filtered bus count should reflect the selected boarding or dropping point', async function () {
  const filteredCount = await this.busDiscoveryAction.getResultsCount();
  expect(filteredCount).toBeGreaterThan(0);
  expect(filteredCount).toBeLessThanOrEqual(this.initialDiscoveryCount);
});

When('the user opens the popular tab using Excel row {string}', async function (testCaseId) {
  const { tabName } = getDiscoveryRow(testCaseId);
  await this.busDiscoveryAction.selectPopularTab(tabName);
});

Then('available operators should be displayed under the tab', async function () {
  const operators = await this.busDiscoveryAction.getPopularFilterPillTexts();
  expect(operators.length).toBeGreaterThan(0);
});

Then('the displayed bus cards should match the selected operator', async function () {
  const filteredCount = await this.busDiscoveryAction.getResultsCount();
  expect(filteredCount).toBeGreaterThan(0);
  expect(filteredCount).toBeLessThanOrEqual(this.initialDiscoveryCount);

  const displayedOperators = await this.busDiscoveryAction.getDisplayedOperators();
  expect(displayedOperators.length).toBeGreaterThan(0);

  const prefix = this.selectedPill.cleanText
    .slice(0, Math.min(this.selectedPill.cleanText.length, 10))
    .toLowerCase();
  // The result list is refreshed asynchronously after the popular filter is
  // selected. Poll the cards so this check evaluates the filtered list instead
  // of transient cards from the previous search results.
  await expect.poll(async () => {
    const operators = await this.busDiscoveryAction.getDisplayedOperators();
    return operators.some((opName) => opName.toLowerCase().includes(prefix));
  }, { timeout: 15000, message: `No displayed bus matched selected operator "${this.selectedPill.cleanText}"` }).toBe(true);
});

When('the user expands sidebar discovery sections using Excel row {string}', async function (testCaseId) {
  const { sectionName, secondSectionName } = getDiscoveryRow(testCaseId);
  this.discoverySections = [sectionName, secondSectionName];
  await this.busDiscoveryAction.expandSidebarSection(sectionName);
  await this.busDiscoveryAction.expandSidebarSection(secondSectionName);
});

Then('both sidebar discovery sections should remain visible', async function () {
  for (const sectionName of this.discoverySections) {
    await expect(this.busDiscoveryAction.discoveryPage.sidebarCollapsibleHeader(sectionName)).toBeVisible();
  }
});

When('the user clears all discovery filters', async function () {
  await this.busDiscoveryAction.clearAllFilters();
});

Then('all discovery filters should be cleared and the initial bus count restored', async function () {
  await expect.poll(() => this.busDiscoveryAction.getResultsCount(), { timeout: 10000 }).toBe(
    this.initialDiscoveryCount
  );
});
