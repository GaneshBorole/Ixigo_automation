const fs = require('fs');
const path = require('path');
const XLSX = require('xlsx');

const TEST_DATA_DIR = path.resolve(__dirname, '../../testdata');

class BaseClass {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
  }

  /**
   * Resolves a test data file path inside tests/TestData unless already absolute.
   * @param {string} filePath
   */
  static resolveTestDataPath(filePath) {
    return path.isAbsolute(filePath) ? filePath : path.join(TEST_DATA_DIR, filePath);
  }

  /**
   * Reads and parses a JSON file from tests/TestData (or an absolute path).
   * @param {string} filePath
   */
  static readJsonData(filePath) {
    const resolvedPath = BaseClass.resolveTestDataPath(filePath);
    const raw = fs.readFileSync(resolvedPath, 'utf-8');
    return JSON.parse(raw);
  }

  /**
   * Opens an Excel workbook and returns the requested worksheet (defaults to first sheet).
   * @param {string} filePath
   * @param {string} [sheetName]
   */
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

  /**
   * Reads a sheet from an Excel (.xlsx/.xls) file into an array of row objects.
   * @param {string} filePath
   * @param {string} [sheetName]
   */
  static readExcelData(filePath, sheetName) {
    const { worksheet } = BaseClass.getWorksheet(filePath, sheetName);
    return XLSX.utils.sheet_to_json(worksheet, { defval: '' });
  }

  /**
   * Reads a single cell value (e.g., "A2", "A4") from an Excel worksheet.
   * @param {string} filePath
   * @param {string} [sheetName]
   * @param {string} cellRef
   */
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

  /**
   * Reads the full data row object for a given cell reference (e.g., "A2" -> row 2).
   * @param {string} filePath
   * @param {string} [sheetName]
   * @param {string} cellRef
   */
  static getExcelRowByCellRef(filePath, sheetName, cellRef) {
    const { value, cellRef: normalizedRef, sheetName: targetSheetName, filePath: resolvedPath } =
      BaseClass.readExcelCell(filePath, sheetName, cellRef);
    const { r } = XLSX.utils.decode_cell(normalizedRef);
    const dataRowIndex = r - 1; // row 0 is Excel header row 1; A2 -> index 0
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

  /**
   * Finds a single row by testCaseId in an Excel test data sheet.
   * @param {string} filePath
   * @param {string} testCaseId
   * @param {string} [sheetName]
   */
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

  async navigateTo(path) {
    const maxAttempts = 3;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        await this.page.goto(path, { waitUntil: 'domcontentloaded', timeout: 45000 });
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

  async clickElement(locator) {
    await this.waitForVisible(locator);
    // Some Ixigo controls are anchors styled as buttons, and Firefox can leave
    // an invisible transition layer over them. Wait for a real hit target before
    // clicking, then retry once after the transition settles.
    try {
      await locator.click({ timeout: 10000 });
    } catch (error) {
      await this.page.waitForTimeout(500);
      await locator.click({ timeout: 10000, force: true });
    }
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

  async getInputValue(locator) {
    await this.waitForVisible(locator);
    return await locator.inputValue();
  }

  /**
   * Returns date formatted as DD/MM/YYYY to match ixigo's date input.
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
}

module.exports = { BaseClass };
