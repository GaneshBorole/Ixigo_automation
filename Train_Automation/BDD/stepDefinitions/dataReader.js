// BDD/stepDefinitions/dataReader.js
const fs = require('fs');
const path = require('path');
const XLSX = require('xlsx');

function getTestDataPath(fileName) {
  const cleaned = String(fileName || '').trim().replace(/^testdata[\\/]/i, '');
  const filePath = path.resolve(__dirname, '../../testdata', cleaned);
  if (!fs.existsSync(filePath)) {
    throw new Error(`Test data file not found: ${filePath}`);
  }
  return filePath;
}

function getWorksheet(fileName, sheetName) {
  const filePath = getTestDataPath(fileName);
  const workbook = XLSX.readFile(filePath);
  const trimmedSheet = String(sheetName || '').trim();
  const worksheet = workbook.Sheets[trimmedSheet];

  if (!worksheet) {
    throw new Error(
      `Sheet "${trimmedSheet}" not found in ${fileName}. Available sheets: ${workbook.SheetNames.join(', ')}`
    );
  }

  return worksheet;
}

function normalizeCellRef(cellRef) {
  const normalized = String(cellRef || '').trim().toUpperCase();
  if (!/^[A-Z]+\d+$/.test(normalized)) {
    throw new Error(`Invalid Excel cell reference "${cellRef}". Expected format like A2 or A4.`);
  }
  return normalized;
}

function pickField(row, candidates) {
  for (const [key, val] of Object.entries(row)) {
    if (candidates.includes(key.trim().toLowerCase())) {
      return val;
    }
  }
  return undefined;
}

function parseDataTableEntries(dataTable) {
  const rows = dataTable.hashes();
  if (!rows.length) {
    throw new Error('DataTable must contain a header row and at least one data row.');
  }

  return rows.map((row, index) => {
    const fileName = pickField(row, ['filename', 'xlsxfile', 'file', 'excelfile', 'xlsxfilename']);
    const sheetName = pickField(row, ['sheetname', 'sheet']);
    const cellRef = pickField(row, ['cell', 'cellref', 'cellreference']);

    if (!fileName || !sheetName || !cellRef) {
      throw new Error(
        `DataTable row ${index + 1} must include fileName, sheetName, and cell columns. Received: ${JSON.stringify(row)}`
      );
    }

    return {
      fileName: String(fileName).trim(),
      sheetName: String(sheetName).trim(),
      cell: normalizeCellRef(cellRef),
    };
  });
}

function readJson(fileName = 'trainTestData.json') {
  const filePath = getTestDataPath(fileName);
  return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
}

function readExcel(fileName = 'trainTestData.xlsx', sheetName = 'SearchData') {
  const worksheet = getWorksheet(fileName, sheetName);
  return XLSX.utils.sheet_to_json(worksheet);
}

/**
 * Read a single cell value (e.g. A2, A4) from the specified Excel file and sheet.
 */
function readExcelCell(fileName, sheetName, cellRef) {
  const worksheet = getWorksheet(fileName, sheetName);
  const normalizedCell = normalizeCellRef(cellRef);
  const cell = worksheet[normalizedCell];

  if (!cell || cell.v === undefined || cell.v === null) {
    throw new Error(`Cell "${normalizedCell}" is empty or not found in sheet "${sheetName}" of ${fileName}`);
  }

  return String(cell.v);
}

/**
 * Read a single cell value along with its full row object (mapped by row-1 headers).
 */
function readExcelRowByCell(fileName, sheetName, cellRef) {
  const worksheet = getWorksheet(fileName, sheetName);
  const normalizedCell = normalizeCellRef(cellRef);
  const cell = worksheet[normalizedCell];

  if (!cell || cell.v === undefined || cell.v === null) {
    throw new Error(`Cell "${normalizedCell}" is empty or not found in sheet "${sheetName}" of ${fileName}`);
  }

  const ref = worksheet['!ref'];
  const rowData = {};
  if (ref) {
    const range = XLSX.utils.decode_range(ref);
    const targetRowIndex = XLSX.utils.decode_cell(normalizedCell).r;
    for (let col = range.s.c; col <= range.e.c; col++) {
      const headerCell = worksheet[XLSX.utils.encode_cell({ c: col, r: range.s.r })];
      if (!headerCell || headerCell.v === undefined || headerCell.v === null) continue;
      const header = String(headerCell.v).trim();
      const rowCell = worksheet[XLSX.utils.encode_cell({ c: col, r: targetRowIndex })];
      rowData[header] = rowCell && rowCell.v !== undefined && rowCell.v !== null ? String(rowCell.v) : '';
    }
  }

  return {
    fileName: String(fileName).trim(),
    sheetName: String(sheetName).trim(),
    cell: normalizedCell,
    value: String(cell.v),
    row: rowData,
  };
}

/**
 * Resolve all rows from a Cucumber DataTable with columns: fileName | sheetName | cell.
 */
function readExcelCellsFromDataTable(dataTable) {
  return parseDataTableEntries(dataTable).map(({ fileName, sheetName, cell }) => ({
    fileName,
    sheetName,
    cell,
    value: readExcelCell(fileName, sheetName, cell),
  }));
}

/**
 * Resolve cell values and their row objects from a Cucumber DataTable: fileName | sheetName | cell.
 */
function readExcelRowsFromDataTable(dataTable) {
  return parseDataTableEntries(dataTable).map(({ fileName, sheetName, cell }) =>
    readExcelRowByCell(fileName, sheetName, cell)
  );
}

module.exports = {
  readJson,
  readExcel,
  readExcelCell,
  readExcelRowByCell,
  readExcelCellsFromDataTable,
  readExcelRowsFromDataTable,
};
