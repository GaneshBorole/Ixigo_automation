import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import XLSX from 'xlsx';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const FLIGHT_TEST_DATA_DIR = path.resolve(__dirname, '../TestData/flights');
const ROOT_TEST_DATA_DIR = path.resolve(__dirname, '../TestData');

// Uses CLI environment variable if passed, otherwise defaults to planTripData.xlsx
const DEFAULT_EXCEL_FILE = process.env.EXCEL_FILE || 'planTripData.xlsx';

/**
 * Resolve an absolute path inside TestData/flights (with fallback to TestData/).
 * @param {string} fileName
 */
export function getTestDataPath(fileName) {
    if (path.isAbsolute(fileName)) return fileName;
    const flightCandidate = path.resolve(FLIGHT_TEST_DATA_DIR, fileName);
    if (fs.existsSync(flightCandidate)) return flightCandidate;
    return path.resolve(ROOT_TEST_DATA_DIR, fileName);
}

/**
 * Load and parse a JSON file from TestData.
 * @param {string} [fileName='groupBookingData.json']
 */
export function readJsonData(fileName = 'groupBookingData.json') {
    const filePath = getTestDataPath(fileName);
    const raw = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(raw);
}

/**
 * Open an Excel worksheet from TestData.
 * @param {string} sheetName
 * @param {string} [fileName=DEFAULT_EXCEL_FILE]
 */
function getWorksheet(sheetName, fileName = DEFAULT_EXCEL_FILE) {
    const filePath = getTestDataPath(fileName);
    const buffer = fs.readFileSync(filePath);
    const workbook = XLSX.read(buffer, { type: 'buffer' });
    const sheet = workbook.Sheets[sheetName];
    if (!sheet) {
        throw new Error(
            `Worksheet "${sheetName}" not found in ${filePath}. Available sheets: ${workbook.SheetNames.join(', ')}`
        );
    }
    return sheet;
}

/**
 * Load rows from a named Excel worksheet inside TestData.
 * @param {string} [sheetName='SourceParams']
 * @param {string} [fileName=DEFAULT_EXCEL_FILE]
 */
export function readExcelSheet(sheetName = 'SourceParams', fileName = DEFAULT_EXCEL_FILE) {
    const sheet = getWorksheet(sheetName, fileName);
    return XLSX.utils.sheet_to_json(sheet, { defval: '' });
}

/**
 * Read a single cell value (e.g., "A2", "A4") from an Excel file and worksheet.
 * @param {string} fileName
 * @param {string} sheetName
 * @param {string} cellRef
 * @returns {string}
 */
export function readExcelCell(fileName, sheetName, cellRef) {
    const sheet = getWorksheet(sheetName, fileName);
    const normalizedRef = String(cellRef).trim().toUpperCase();
    const cell = sheet[normalizedRef];
    if (!cell || cell.v === undefined || cell.v === null || String(cell.v).trim() === '') {
        throw new Error(
            `Cell "${normalizedRef}" is empty or missing in worksheet "${sheetName}" of ${fileName}`
        );
    }
    return String(cell.v).trim();
}

/**
 * Read key-value pairs from any named Config worksheet into a plain object.
 * Backward-compatible if called as readExcelConfig('someFile.xlsx').
 * @param {string} [sheetName='Config']
 * @param {string} [fileName=DEFAULT_EXCEL_FILE]
 */
export function readExcelConfig(sheetName = 'Config', fileName = DEFAULT_EXCEL_FILE) {
    // Backward compatibility: if someone passes a filename as the 1st argument
    if (sheetName.endsWith('.xlsx') || sheetName.endsWith('.xls')) {
        fileName = sheetName;
        sheetName = 'Config';
    }
    const rows = readExcelSheet(sheetName, fileName);
    return Object.fromEntries(rows.map((row) => [row.key, row.value]));
}
