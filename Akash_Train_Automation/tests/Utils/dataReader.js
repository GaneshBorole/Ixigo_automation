const fs = require('fs');
const path = require('path');
const XLSX = require('xlsx');

const PROJECT_ROOT = path.resolve(__dirname, '../..');

/**
 * Reads a worksheet from an Excel (.xlsx) file and returns rows as JSON objects.
 * @param {string} relativeFilePath - Path relative to project root (e.g., 'testData/trainSearchData.xlsx')
 * @param {string} [sheetName] - Optional sheet name; defaults to the first sheet
 * @returns {Array<Record<string, any>>}
 */
function readExcelData(relativeFilePath, sheetName) {
  const fullPath = path.resolve(PROJECT_ROOT, relativeFilePath);
  const workbook = XLSX.readFile(fullPath);
  const targetSheetName = sheetName || workbook.SheetNames[0];
  const worksheet = workbook.Sheets[targetSheetName];
  if (!worksheet) {
    throw new Error(`Sheet "${targetSheetName}" not found in ${ fullPath } `);
  }
  return XLSX.utils.sheet_to_json(worksheet, { defval: '' });
}

/**
 * Reads and parses a JSON test data file.
 * @param {string} relativeFilePath - Path relative to project root (e.g., 'testData/invalidStations.json')
 * @returns {any}
 */
function readJsonData(relativeFilePath) {
  const fullPath = path.resolve(PROJECT_ROOT, relativeFilePath);
  const raw = fs.readFileSync(fullPath, 'utf-8');
  return JSON.parse(raw);
}

module.exports = { readExcelData, readJsonData };
