import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import XLSX from 'xlsx';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Resolve an absolute path inside the TestData directory.
 * @param {string} fileName
 */
export function getTestDataPath(fileName) {
    return path.resolve(__dirname, fileName);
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
 * Load rows from a named Excel worksheet inside TestData.
 * @param {string} [sheetName='SourceParams']
 * @param {string} [fileName='groupBookingData.xlsx']
 */
export function readExcelSheet(sheetName = 'SourceParams', fileName = 'groupBookingData.xlsx') {
    const filePath = getTestDataPath(fileName);
    const buffer = fs.readFileSync(filePath);
    const workbook = XLSX.read(buffer, { type: 'buffer' });
    const sheet = workbook.Sheets[sheetName];
    if (!sheet) {
        throw new Error(`Worksheet "${sheetName}" not found in ${filePath}`);
    }
    return XLSX.utils.sheet_to_json(sheet, { defval: '' });
}

/**
 * Read key-value pairs from the Config worksheet into a plain object.
 * @param {string} [fileName='groupBookingData.xlsx']
 */
export function readExcelConfig(fileName = 'groupBookingData.xlsx') {
    const rows = readExcelSheet('Config', fileName);
    return Object.fromEntries(rows.map((row) => [row.key, row.value]));
}
