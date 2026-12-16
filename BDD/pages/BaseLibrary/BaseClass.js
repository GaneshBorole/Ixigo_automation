import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import XLSX from 'xlsx';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TEST_DATA_DIR = path.resolve(__dirname, '../../../TestData/buses');
const DAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_LONG = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

class BaseClass {
  /**
   * Shared base page object/action utilities across Flights, Trains, Buses, and Hotels.
   * @param {import('@playwright/test').Page} page
   * @param {import('@playwright/test').expect} [expect]
   */
  constructor(page, expect) {
    this.page = page;
    this.expect = expect;
  }

  // ==================== Flights Helpers ====================

  async launchbrowserandgotourl(url) {
    try {
      await this.page.goto(url, {
        waitUntil: 'domcontentloaded',
        timeout: 60000,
      });
    } catch (err) {
      await this.page.waitForTimeout(1000);
      await this.page.goto(url, {
        waitUntil: 'domcontentloaded',
        timeout: 60000,
      });
    }
    await this.page
      .waitForFunction(
        () => document.body && document.body.innerText.trim().length > 0,
        { timeout: 15000 }
      )
      .catch(() => {});
  }

  async closebrowser() {
    await this.page.close();
  }

  async launchBrowserAndGotoURL(url) {
    await this.page.goto(url, { waitUntil: 'domcontentloaded' });
  }

  async closeBrowser() {
    await this.page.close();
  }

  async scrollToElement(element) {
    await element.scrollIntoViewIfNeeded();
  }

  // ==================== Navigation & Common UI Helpers ====================

  async openUrl(url) {
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        await this.page.goto(url, { waitUntil: 'domcontentloaded' });
        return;
      } catch (err) {
        if (attempt === 2) throw err;
        await this.page.waitForTimeout(500);
      }
    }
  }

  async navigateTo(targetPath) {
    const maxAttempts = 3;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        await this.page.goto(targetPath, { waitUntil: 'domcontentloaded', timeout: 45000 });
        return;
      } catch (err) {
        if (attempt === maxAttempts) throw err;
        await this.page.waitForTimeout(attempt * 2500);
      }
    }
  }

  async waitForVisible(locator, timeout = 15000) {
    await locator.waitFor({ state: 'visible', timeout });
  }

  async waitVisible(locator, timeout = 10000) {
    await locator.waitFor({ state: 'visible', timeout });
  }

  async isVisible(locator, timeout = 5000) {
    try {
      await locator.waitFor({ state: 'visible', timeout });
      return true;
    } catch {
      return false;
    }
  }

  async wait(ms) {
    await this.page.waitForTimeout(ms);
  }

  async click(locator) {
    await locator.click();
  }

  async tryClick(locator, timeout = 5000) {
    try {
      await locator.click({ timeout });
      return true;
    } catch {
      return false;
    }
  }

  async clickElement(locator) {
    await this.waitForVisible(locator);
    // Retrying with force handles transient overlays on ixigo links/buttons (especially in Firefox).
    try {
      await locator.click({ timeout: 10000 });
    } catch (error) {
      await this.page.waitForTimeout(500);
      await locator.click({ timeout: 10000, force: true });
    }
  }

  async typeSlowly(locator, text) {
    await locator.click();
    await locator.pressSequentially(text, { delay: 80 });
    if ((await locator.inputValue()) !== text) {
      await locator.fill('');
      await locator.click();
      await locator.pressSequentially(text, { delay: 80 });
    }
  }

  async typeText(locator, text) {
    await locator.waitFor({ state: 'visible' });
    await locator.click();
    await locator.fill(text);
  }

  async typeForAutocomplete(locator, text, delay = 90) {
    await this.waitForVisible(locator);
    try {
      await locator.click({ timeout: 10000 });
    } catch (error) {
      await this.page.waitForTimeout(500);
      await locator.click({ timeout: 10000, force: true });
    }
    await this.page.waitForTimeout(150);
    await locator.fill('');
    await locator.pressSequentially(text, { delay });
  }

  async typeSequentially(locator, text) {
    await locator.waitFor({ state: 'visible', timeout: 15000 });
    await locator.click();
    await locator.fill('');
    await this.page.waitForTimeout(150);
    if (text.length > 0) {
      await locator.pressSequentially(text, { delay: 50 });
    }
  }

  async clearInput(locator) {
    await locator.waitFor({ state: 'visible', timeout: 15000 });
    await locator.click();
    await locator.fill('');
  }

  async clickAndWaitForUrl(locator, urlPattern, timeoutMs = 25000) {
    const deadline = Date.now() + timeoutMs;
    let lastError;
    while (Date.now() < deadline) {
      if (urlPattern.test(this.page.url())) return;
      const remaining = deadline - Date.now();
      try {
        await locator.waitFor({ state: 'visible', timeout: Math.min(8000, Math.max(1000, remaining)) });
        await locator.scrollIntoViewIfNeeded().catch(() => {});
        await locator.click();
        await this.page.waitForURL(urlPattern, {
          timeout: Math.min(5000, Math.max(1000, deadline - Date.now())),
        });
        return;
      } catch (err) {
        lastError = err;
        if (urlPattern.test(this.page.url())) return;
      }
    }
    throw lastError || new Error(`URL did not match ${urlPattern} within ${timeoutMs}ms`);
  }

  async getElementText(locator) {
    await locator.waitFor({ state: 'visible' });
    return (await locator.innerText()).trim();
  }

  async getInputValue(locator) {
    await this.waitForVisible(locator);
    return await locator.inputValue();
  }

  // ==================== Hotels Tab & Frame Helpers ====================

  async switchToTab(urlPattern, timeout = 15000) {
    const end = Date.now() + timeout;
    while (Date.now() < end) {
      for (const tab of this.page.context().pages()) {
        if (urlPattern.test(tab.url())) {
          this.page = tab;
          return true;
        }
      }
      await this.page.waitForTimeout(500);
    }
    return false;
  }

  async hasTextInTabs(textPattern, timeout = 3000) {
    const end = Date.now() + timeout;
    while (Date.now() < end) {
      for (const tab of this.page.context().pages()) {
        try {
          const text = await tab.locator('body').innerText({ timeout: 1000 });
          if (textPattern.test(text)) return true;
        } catch {}
      }
      await this.page.waitForTimeout(500);
    }
    return false;
  }

  // ==================== Trains Hydration & Date Helpers ====================

  async waitForHydrated(locator) {
    await locator.waitFor({ state: 'visible', timeout: 20_000 });
    const deadline = Date.now() + 20_000;
    while (Date.now() < deadline) {
      const hydrated = await locator
        .evaluate(
          (el) =>
            Boolean(el) &&
            el.isConnected &&
            Object.keys(el).some((k) => k.startsWith('__reactProps$') || k.startsWith('__reactEvents$'))
        )
        .catch(() => false);
      if (hydrated) return;
      await this.page.waitForTimeout(100);
    }
    throw new Error(`Timed out waiting for React hydration on ${locator}`);
  }

  getOffsetDate(offsetDays = 0) {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() + offsetDays);
    return date;
  }

  // e.g. "Thu, 10 Dec"
  formatFieldDate(date) {
    const dayName = DAYS_SHORT[date.getDay()];
    const dayNum = String(date.getDate()).padStart(2, '0');
    const monthName = MONTHS_SHORT[date.getMonth()];
    return `${dayName}, ${dayNum} ${monthName}`;
  }

  // e.g. "December 10, 2026"
  formatCalendarAriaLabel(date) {
    const monthName = MONTHS_LONG[date.getMonth()];
    const dayNum = date.getDate();
    const year = date.getFullYear();
    return `${monthName} ${dayNum}, ${year}`;
  }

  // e.g. "10-12-2026"
  formatUrlDate(date) {
    const dayNum = String(date.getDate()).padStart(2, '0');
    const monthNum = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${dayNum}-${monthNum}-${year}`;
  }

  // e.g. "10 Dec"
  formatShortDayMonth(date) {
    const dayNum = String(date.getDate()).padStart(2, '0');
    const monthName = MONTHS_SHORT[date.getMonth()];
    return `${dayNum} ${monthName}`;
  }

  /**
   * Returns date formatted as DD/MM/YYYY to match ixigo's bus date input.
   * @param {number} offsetDays
   */
  getFormattedDate(offsetDays = 0) {
    const date = new Date();
    date.setDate(date.getDate() + offsetDays);
    const dd = String(date.getDate()).padStart(2, '0');
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const yyyy = date.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
  }

  // ==================== TestData JSON & Excel Helpers ====================

  static resolveTestDataPath(filePath) {
    return path.isAbsolute(filePath) ? filePath : path.join(TEST_DATA_DIR, filePath);
  }

  static readJsonData(filePath) {
    const resolvedPath = BaseClass.resolveTestDataPath(filePath);
    const raw = fs.readFileSync(resolvedPath, 'utf-8');
    return JSON.parse(raw);
  }

  static getWorksheet(filePath, sheetName) {
    const resolvedPath = BaseClass.resolveTestDataPath(filePath);
    const workbook = XLSX.readFile(resolvedPath);
    const targetSheetName = sheetName || workbook.SheetNames[0];
    const worksheet = workbook.Sheets[targetSheetName];
    if (!worksheet) {
      throw new Error(
        `Sheet "${targetSheetName}" not found in "${resolvedPath}". Available sheets: ${workbook.SheetNames.join(', ')}`
      );
    }
    return { resolvedPath, workbook, targetSheetName, worksheet };
  }

  static readExcelData(filePath, sheetName) {
    const { worksheet } = BaseClass.getWorksheet(filePath, sheetName);
    return XLSX.utils.sheet_to_json(worksheet, { defval: '' });
  }

  static readExcelCell(filePath, sheetName, cellRef) {
    const normalizedRef = String(cellRef || '').trim().toUpperCase();
    if (!/^[A-Z]+\d+$/.test(normalizedRef)) {
      throw new Error(`Invalid Excel cell reference "${cellRef}". Expected format like A2 or A4.`);
    }
    const { resolvedPath, targetSheetName, worksheet } = BaseClass.getWorksheet(filePath, sheetName);
    const cell = worksheet[normalizedRef];
    return {
      value: cell && cell.v !== undefined ? String(cell.v).trim() : '',
      cellRef: normalizedRef,
      sheetName: targetSheetName,
      filePath: resolvedPath,
    };
  }

  static getExcelRowByCellRef(filePath, sheetName, cellRef) {
    const { value, cellRef: normalizedRef, sheetName: targetSheetName, filePath: resolvedPath } =
      BaseClass.readExcelCell(filePath, sheetName, cellRef);
    const { r } = XLSX.utils.decode_cell(normalizedRef);
    const dataRowIndex = r - 1;
    if (dataRowIndex < 0) {
      throw new Error(`Cell reference "${normalizedRef}" points to header row 1; use row 2 or below.`);
    }
    const rows = BaseClass.readExcelData(resolvedPath, targetSheetName);
    const row = rows[dataRowIndex];
    if (!row) {
      throw new Error(
        `No data row found at cell "${normalizedRef}" in "${resolvedPath}" (${targetSheetName}).`
      );
    }
    return {
      ...row,
      _cellRef: normalizedRef,
      _cellValue: value,
      _sheetName: targetSheetName,
      _fileName: path.basename(resolvedPath),
    };
  }

  static getExcelRowByTestCase(filePath, testCaseId, sheetName) {
    const rows = BaseClass.readExcelData(filePath, sheetName);
    const match = rows.find((row) => row.testCaseId === testCaseId);
    if (!match) {
      throw new Error(`Test case "${testCaseId}" not found in "${filePath}".`);
    }
    return match;
  }

  readJsonData(filePath) {
    return BaseClass.readJsonData(filePath);
  }

  readExcelData(filePath, sheetName) {
    return BaseClass.readExcelData(filePath, sheetName);
  }

  readExcelCell(filePath, sheetName, cellRef) {
    return BaseClass.readExcelCell(filePath, sheetName, cellRef);
  }

  getExcelRowByCellRef(filePath, sheetName, cellRef) {
    return BaseClass.getExcelRowByCellRef(filePath, sheetName, cellRef);
  }

  getExcelRowByTestCase(filePath, testCaseId, sheetName) {
    return BaseClass.getExcelRowByTestCase(filePath, testCaseId, sheetName);
  }
}

export { BaseClass };
