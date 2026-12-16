import fs from 'node:fs';
import path from 'node:path';
import ExcelJS from 'exceljs';

/**
 * Reusable Excel (.xlsx) reader utility supporting dynamic file names, sheet names,
 * and A1-style cell references (e.g. A2, A4) with optional DataModel/POJO hydration.
 */
class ExcelReader {
    /**
     * Resolve an Excel file path from an absolute path, workspace-relative path,
     * or bare file name (checking BDD/TestData and TestData directories).
     *
     * @param {string} fileNameOrPath
     * @returns {string}
     */
    static resolveExcelPath(fileNameOrPath) {
        const input = String(fileNameOrPath || '').trim();
        if (!input) {
            throw new Error('Excel file name/path must not be empty');
        }

        const candidates = path.isAbsolute(input)
            ? [input]
            : [
                path.resolve(process.cwd(), input),
                path.resolve(process.cwd(), 'TestData', 'flights', input),
                path.resolve(process.cwd(), 'BDD', 'TestData', input),
                path.resolve(process.cwd(), 'TestData', input),
            ];

        for (const candidate of candidates) {
            if (fs.existsSync(candidate)) {
                return candidate;
            }
        }

        throw new Error(
            `Excel file "${input}" not found. Checked: ${candidates.join(', ')}`
        );
    }

    /**
     * Parse an A1-style cell reference (e.g. "A2", "B4") into column and row indices.
     *
     * @param {string} cellRef
     * @returns {{ columnLetters: string, colNumber: number, rowNumber: number, normalizedRef: string }}
     */
    static parseCellRef(cellRef) {
        const normalized = String(cellRef || '').trim().toUpperCase();
        const match = /^([A-Z]+)([1-9][0-9]*)$/.exec(normalized);
        if (!match) {
            throw new Error(`Invalid Excel cell reference "${cellRef}". Expected format like A2 or A4.`);
        }

        const [, columnLetters, rowStr] = match;
        let colNumber = 0;
        for (let i = 0; i < columnLetters.length; i++) {
            colNumber = colNumber * 26 + (columnLetters.charCodeAt(i) - 64);
        }

        return {
            columnLetters,
            colNumber,
            rowNumber: Number.parseInt(rowStr, 10),
            normalizedRef: normalized,
        };
    }

    /**
     * Extract a normalized trimmed string value from an ExcelJS cell.
     *
     * @param {import('exceljs').Cell} cell
     * @returns {string}
     */
    static extractCellValue(cell) {
        if (!cell) return '';
        let val = cell.value;
        if (val === null || val === undefined) return '';

        if (typeof val === 'object') {
            if ('result' in val && val.result !== undefined) {
                val = val.result;
            } else if (Array.isArray(val.richText)) {
                val = val.richText.map((part) => part.text || '').join('');
            } else if ('text' in val && val.text !== undefined) {
                val = val.text;
            } else if (val instanceof Date) {
                return val.toISOString().split('T')[0];
            }
        }

        if (val === null || val === undefined) return '';
        return String(val).trim();
    }

    /**
     * Load a workbook and locate the requested worksheet by exact or case-insensitive name.
     *
     * @param {string} fileNameOrPath
     * @param {string} sheetName
     * @returns {Promise<{ resolvedPath: string, worksheet: import('exceljs').Worksheet }>}
     */
    static async loadWorksheet(fileNameOrPath, sheetName) {
        const resolvedPath = ExcelReader.resolveExcelPath(fileNameOrPath);
        const workbook = new ExcelJS.Workbook();
        await workbook.xlsx.readFile(resolvedPath);

        const targetName = String(sheetName || '').trim();
        let worksheet = workbook.getWorksheet(targetName);
        if (!worksheet) {
            worksheet = workbook.worksheets.find(
                (ws) => ws.name.trim().toLowerCase() === targetName.toLowerCase()
            );
        }

        if (!worksheet) {
            const available = workbook.worksheets.map((ws) => ws.name).join(', ');
            throw new Error(
                `Sheet "${targetName}" not found in ${resolvedPath}. Available sheets: [${available}]`
            );
        }

        return { resolvedPath, worksheet };
    }

    /**
     * Extract header names from row 1 of a worksheet mapped by 1-based column index.
     *
     * @param {import('exceljs').Worksheet} worksheet
     * @returns {Map<number, string>}
     */
    static getHeaderMap(worksheet) {
        const headerRow = worksheet.getRow(1);
        const headers = new Map();

        headerRow.eachCell({ includeEmpty: false }, (cell, colNumber) => {
            const headerName = ExcelReader.extractCellValue(cell);
            if (headerName) {
                headers.set(colNumber, headerName);
            }
        });

        if (headers.size === 0) {
            throw new Error(`Header row (row 1) is empty in sheet "${worksheet.name}"`);
        }

        return headers;
    }

    /**
     * Map a worksheet row into a header-keyed object.
     *
     * @param {import('exceljs').Row} row
     * @param {Map<number, string>} headers
     * @returns {Record<string, string>}
     */
    static mapRowToObject(row, headers) {
        const record = {};
        for (const [colNumber, headerName] of headers.entries()) {
            record[headerName] = ExcelReader.extractCellValue(row.getCell(colNumber));
        }
        return record;
    }

    /**
     * Read a single cell value using file name, sheet name, and A1 cell reference.
     *
     * @param {string} fileNameOrPath
     * @param {string} sheetName
     * @param {string} cellRef
     * @returns {Promise<string>}
     */
    static async readCell(fileNameOrPath, sheetName, cellRef) {
        const { normalizedRef } = ExcelReader.parseCellRef(cellRef);
        const { worksheet } = await ExcelReader.loadWorksheet(fileNameOrPath, sheetName);
        return ExcelReader.extractCellValue(worksheet.getCell(normalizedRef));
    }

    /**
     * Read an entire worksheet as header-keyed objects (optionally hydrated with ModelClass).
     *
     * @template T
     * @param {string} fileNameOrPath
     * @param {string} sheetName
     * @param {new (obj: any) => T} [ModelClass]
     * @returns {Promise<T[] | Record<string, string>[]>}
     */
    static async readSheet(fileNameOrPath, sheetName, ModelClass) {
        const { worksheet } = await ExcelReader.loadWorksheet(fileNameOrPath, sheetName);
        const headers = ExcelReader.getHeaderMap(worksheet);
        const results = [];

        for (let r = 2; r <= worksheet.rowCount; r++) {
            const row = worksheet.getRow(r);
            const rawObj = ExcelReader.mapRowToObject(row, headers);
            const hasValues = Object.values(rawObj).some((v) => v !== '');
            if (!hasValues) continue;
            results.push(ModelClass ? new ModelClass(rawObj) : rawObj);
        }

        return results;
    }

    /**
     * Read the full test record for the row referenced by a cell coordinate (e.g. A2, A4).
     * Validates that the cell itself has a value and returns the mapped row record.
     *
     * @template T
     * @param {string} fileNameOrPath
     * @param {string} sheetName
     * @param {string} cellRef
     * @param {new (obj: any) => T} [ModelClass]
     * @returns {Promise<{ record: T | Record<string, string>, cellRef: string, cellValue: string, rowNumber: number, sheetName: string, filePath: string }>}
     */
    static async readRowByCellRef(fileNameOrPath, sheetName, cellRef, ModelClass) {
        const { rowNumber, normalizedRef } = ExcelReader.parseCellRef(cellRef);
        if (rowNumber < 2) {
            throw new Error(`Cell reference "${normalizedRef}" points to header row 1; expected a data row (>= 2).`);
        }

        const { resolvedPath, worksheet } = await ExcelReader.loadWorksheet(fileNameOrPath, sheetName);
        const headers = ExcelReader.getHeaderMap(worksheet);
        const targetCellValue = ExcelReader.extractCellValue(worksheet.getCell(normalizedRef));

        if (!targetCellValue) {
            throw new Error(
                `Cell "${normalizedRef}" in sheet "${worksheet.name}" (${resolvedPath}) is empty.`
            );
        }

        const row = worksheet.getRow(rowNumber);
        const rawRecord = ExcelReader.mapRowToObject(row, headers);
        const record = ModelClass ? new ModelClass(rawRecord) : rawRecord;

        return {
            record,
            cellRef: normalizedRef,
            cellValue: targetCellValue,
            rowNumber,
            sheetName: worksheet.name,
            filePath: resolvedPath,
        };
    }
}

export { ExcelReader };
