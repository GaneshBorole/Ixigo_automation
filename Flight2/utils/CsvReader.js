const fs = require('fs');
const path = require('path');

/**
 * Reusable RFC-4180 compliant UTF-8 CSV reader.
 * Supports quoted values, commas inside quotes, escaped quotes (""), empty cells, and CRLF/LF newlines.
 */
class CsvReader {
    /**
     * Parse raw UTF-8 CSV text into a 2D array of string cells.
     * @param {string} content
     * @returns {string[][]}
     */
    static parseRaw(content) {
        const clean = String(content || '').replace(/^\uFEFF/, '');
        const rows = [];
        let currentRow = [];
        let currentCell = '';
        let inQuotes = false;

        for (let i = 0; i < clean.length; i++) {
            const ch = clean[i];
            const next = clean[i + 1];

            if (inQuotes) {
                if (ch === '"' && next === '"') {
                    currentCell += '"';
                    i++;
                } else if (ch === '"') {
                    inQuotes = false;
                } else {
                    currentCell += ch;
                }
            } else if (ch === '"') {
                inQuotes = true;
            } else if (ch === ',') {
                currentRow.push(currentCell);
                currentCell = '';
            } else if (ch === '\r' && next === '\n') {
                currentRow.push(currentCell);
                rows.push(currentRow);
                currentRow = [];
                currentCell = '';
                i++;
            } else if (ch === '\n' || ch === '\r') {
                currentRow.push(currentCell);
                rows.push(currentRow);
                currentRow = [];
                currentCell = '';
            } else {
                currentCell += ch;
            }
        }

        if (currentCell.length > 0 || currentRow.length > 0) {
            currentRow.push(currentCell);
            rows.push(currentRow);
        }

        return rows.filter((row) => !(row.length === 1 && row[0].trim() === ''));
    }

    /**
     * Read a CSV file relative to the project root (or absolute path) and return row objects keyed by header.
     * @param {string} relativeOrAbsolutePath
     * @returns {Record<string, string>[]}
     */
    static readCsv(relativeOrAbsolutePath) {
        const resolvedPath = path.isAbsolute(relativeOrAbsolutePath)
            ? relativeOrAbsolutePath
            : path.resolve(process.cwd(), relativeOrAbsolutePath);

        const content = fs.readFileSync(resolvedPath, 'utf-8');
        const matrix = CsvReader.parseRaw(content);
        if (matrix.length < 2) return [];

        const headers = matrix[0].map((h) => h.trim());
        return matrix.slice(1).map((cells) => {
            const record = {};
            headers.forEach((header, idx) => {
                record[header] = cells[idx] !== undefined ? cells[idx].trim() : '';
            });
            return record;
        });
    }

    /**
     * Look up a single row from a CSV file by its testCaseId column value.
     * @param {string} relativeOrAbsolutePath
     * @param {string} testCaseId
     * @returns {Record<string, string>}
     */
    static getRowByTestCaseId(relativeOrAbsolutePath, testCaseId) {
        const rows = CsvReader.readCsv(relativeOrAbsolutePath);
        const match = rows.find((row) => row.testCaseId === testCaseId);
        if (!match) {
            throw new Error(`CSV testCaseId "${testCaseId}" not found in ${relativeOrAbsolutePath}`);
        }
        return match;
    }
}

module.exports = { CsvReader };
