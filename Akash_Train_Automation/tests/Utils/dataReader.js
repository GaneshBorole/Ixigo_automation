const fs = require('fs');
const path = require('path');
const XLSX = require('xlsx');

// Project root folder (two levels up from tests/Utils)
const PROJECT_ROOT = path.resolve(__dirname, '../..');
const FEATURES_DIR = path.join(PROJECT_ROOT, 'BDD', 'features');

/**
 * Resolve a data file path dynamically at runtime (no need to hardcode paths inside JS files).
 * Supports:
 * 1) Absolute paths (e.g., "D:/prodData/trainDateData.xlsx")
 * 2) Optional TEST_DATA_DIR environment variable for production/CI folder overrides
 * 3) Relative paths from the project root (e.g., "testData/trainDateData.xlsx")
 * @param {string} filePath
 * @returns {string}
 */
function resolveDataPath(filePath) {
  if (path.isAbsolute(filePath)) {
    return filePath;
  }

  const customDir = process.env.TEST_DATA_DIR;
  if (customDir) {
    const cleanRelative = filePath.replace(/^testData[/\\]/i, '');
    const customCandidate = path.resolve(customDir, cleanRelative);
    if (fs.existsSync(customCandidate)) {
      return customCandidate;
    }
    return path.resolve(customDir, filePath);
  }

  return path.resolve(PROJECT_ROOT, filePath);
}

/**
 * Read Excel and JSON file paths directly from a Cucumber .feature file.
 * If data file paths change in production, you only update the .feature file without editing/recompiling JS code.
 * @param {string} featureFileName - Feature filename inside BDD/features (e.g., 'TrainDate.feature')
 * @returns {{ excelPath: string | null, sheetName: string | null, jsonPath: string | null }}
 */
function getDataPathsFromFeature(featureFileName) {
  const featurePath = path.join(FEATURES_DIR, featureFileName);
  if (!fs.existsSync(featurePath)) {
    throw new Error(`Feature file not found: ${featurePath}`);
  }

  const content = fs.readFileSync(featurePath, 'utf-8');
  const excelMatch = content.match(/Excel file "([^"]+)"(?:\s+sheet "([^"]+)")?/i);
  const jsonMatch = content.match(/JSON file "([^"]+)"/i);

  return {
    excelPath: excelMatch ? excelMatch[1] : null,
    sheetName: excelMatch && excelMatch[2] ? excelMatch[2] : null,
    jsonPath: jsonMatch ? jsonMatch[1] : null,
  };
}

/**
 * Read rows from an Excel (.xlsx) file and convert them into JavaScript objects.
 * @param {string} filePath - Path from .feature file (or relative/absolute path)
 * @param {string} [sheetName] - Sheet name to read; uses the first sheet if omitted
 * @returns {Array<Record<string, any>>}
 */
function readExcelData(filePath, sheetName) {
  const fullPath = resolveDataPath(filePath);
  if (!fs.existsSync(fullPath)) {
    throw new Error(`Excel test data file not found: ${fullPath}`);
  }
  const workbook = XLSX.readFile(fullPath);
  const targetSheetName = sheetName || workbook.SheetNames[0];
  const worksheet = workbook.Sheets[targetSheetName];
  if (!worksheet) {
    throw new Error(`Sheet "${targetSheetName}" not found in ${fullPath}`);
  }
  // Convert Excel rows to JSON objects (empty cells become '')
  return XLSX.utils.sheet_to_json(worksheet, { defval: '' });
}

/**
 * Read and parse a JSON test data file into a JavaScript object/array.
 * @param {string} filePath - Path from .feature file (or relative/absolute path)
 * @returns {any}
 */
function readJsonData(filePath) {
  const fullPath = resolveDataPath(filePath);
  if (!fs.existsSync(fullPath)) {
    throw new Error(`JSON test data file not found: ${fullPath}`);
  }
  const raw = fs.readFileSync(fullPath, 'utf-8');
  return JSON.parse(raw);
}

/**
 * Read a single cell value (e.g., "A2", "A4") from an Excel file and sheet.
 * Used when a Cucumber DataTable passes file name, sheet name, and cell reference dynamically.
 * @param {string} filePath - Excel file path from .feature file
 * @param {string} sheetName - Worksheet name inside the Excel file
 * @param {string} cellRef - Cell address like "A2" or "A4"
 * @returns {string | number | boolean}
 */
function readExcelCell(filePath, sheetName, cellRef) {
  const fullPath = resolveDataPath(filePath);
  if (!fs.existsSync(fullPath)) {
    throw new Error(`Excel test data file not found: ${fullPath}`);
  }
  const workbook = XLSX.readFile(fullPath);
  const targetSheetName = sheetName || workbook.SheetNames[0];
  const worksheet = workbook.Sheets[targetSheetName];
  if (!worksheet) {
    throw new Error(`Sheet "${targetSheetName}" not found in ${fullPath}`);
  }
  const normalizedCell = String(cellRef || '').trim().toUpperCase();
  const cell = worksheet[normalizedCell];
  if (!cell || cell.v === undefined) {
    throw new Error(`Cell "${normalizedCell}" is empty or not found in "${targetSheetName}" (${fullPath})`);
  }
  return cell.v;
}

/**
 * Read a Gherkin DataTable (`| file | sheet | cell |`) from a .feature file for a given tag.
 * Lets Playwright TestScripts reuse the same dynamic DataTable defined in the .feature file.
 * @param {string} featureFileName - Feature filename inside BDD/features
 * @param {string} tagName - Tag above the scenario (e.g., '@TC_10')
 * @returns {Array<{ file: string, sheet: string, cell: string }>}
 */
function getCellDataTableFromFeature(featureFileName, tagName) {
  const featurePath = path.join(FEATURES_DIR, featureFileName);
  if (!fs.existsSync(featurePath)) {
    throw new Error(`Feature file not found: ${featurePath}`);
  }

  const lines = fs.readFileSync(featurePath, 'utf-8').split(/\r?\n/);
  let inTargetScenario = false;
  let headers = null;
  const rows = [];

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (line.includes(tagName)) {
      inTargetScenario = true;
      continue;
    }
    if (!inTargetScenario) continue;

    if (line.startsWith('|')) {
      const cells = line
        .slice(1, -1)
        .split('|')
        .map((c) => c.trim());
      if (!headers) {
        headers = cells;
      } else {
        const row = {};
        headers.forEach((key, idx) => {
          row[key] = cells[idx] ?? '';
        });
        rows.push(row);
      }
    } else if (rows.length > 0) {
      break;
    }
  }

  return rows;
}

module.exports = {
  readExcelData,
  readExcelCell,
  readJsonData,
  getDataPathsFromFeature,
  getCellDataTableFromFeature,
  resolveDataPath,
};
