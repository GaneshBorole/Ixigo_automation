import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import XLSX from 'xlsx';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const testDataDir = path.join(__dirname, '..', 'TestData', 'hotels');
const defaultExcelFile = 'IxigoHotelTestData.xlsx';

// Shared helper to read a worksheet from any Excel file inside TestData
function getWorksheet(fileName, sheetName) {
  if (!fileName || typeof fileName !== 'string') {
    throw new Error('Excel file name must be a non-empty string');
  }
  if (!sheetName || typeof sheetName !== 'string') {
    throw new Error('Sheet name must be a non-empty string');
  }

  const filePath = path.join(testDataDir, fileName);
  if (!fs.existsSync(filePath)) {
    throw new Error(`Excel file "${fileName}" not found in TestData`);
  }

  const workbook = XLSX.readFile(filePath);
  const sheet = workbook.Sheets[sheetName];
  if (!sheet) {
    throw new Error(`Sheet "${sheetName}" not found in "${fileName}"`);
  }

  return sheet;
}

// Read one sheet from IxigoHotelTestData.xlsx as JSON objects
export function getSheetData(sheetName) {
  const sheet = getWorksheet(defaultExcelFile, sheetName);
  return XLSX.utils.sheet_to_json(sheet);
}

// Find one test case row by TC_ID inside a sheet
export function getTestCaseData(sheetName, tcId) {
  const rows = getSheetData(sheetName);
  return rows.find((row) => row.TC_ID === tcId);
}

// Fetch a single cell value dynamically using fileName, sheetName, and cellRef (e.g. "B2")
export function getCellData(fileName, sheetName, cellRef) {
  if (!cellRef || typeof cellRef !== 'string' || !/^[A-Za-z]+\d+$/.test(cellRef.trim())) {
    throw new Error(`Invalid cell reference "${cellRef}"`);
  }

  const sheet = getWorksheet(fileName, sheetName);
  const normalizedRef = cellRef.trim().toUpperCase();
  const cell = sheet[normalizedRef];

  if (!cell || cell.v === undefined || cell.v === null || String(cell.v).trim() === '') {
    throw new Error(`Cell "${normalizedRef}" in sheet "${sheetName}" is empty`);
  }

  return String(cell.v).trim();
}
