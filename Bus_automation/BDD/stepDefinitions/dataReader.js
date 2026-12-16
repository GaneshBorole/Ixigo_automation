const path = require('path');
const { BaseClass } = require('../../tests/BaseLibrary/baseclass.js');

const TESTDATA_DIR = path.resolve(__dirname, '../../testdata');

/**
 * Resolves a test data filename inside the project-root testdata directory.
 * @param {string} filePath
 */
function resolveTestDataFile(filePath) {
  return path.isAbsolute(filePath) ? filePath : path.join(TESTDATA_DIR, filePath);
}

/**
 * Reads and parses a JSON file from the testdata directory.
 * @param {string} filePath
 */
function readJsonData(filePath) {
  return BaseClass.readJsonData(resolveTestDataFile(filePath));
}

/**
 * Reads an Excel worksheet into an array of row objects from the testdata directory.
 * @param {string} filePath
 * @param {string} [sheetName]
 */
function readExcelData(filePath, sheetName) {
  return BaseClass.readExcelData(resolveTestDataFile(filePath), sheetName);
}

/**
 * Reads a single cell value (e.g. "A2", "A4") from an Excel file in the testdata directory.
 * @param {string} filePath
 * @param {string} sheetName
 * @param {string} cellRef
 */
function readExcelCell(filePath, sheetName, cellRef) {
  return BaseClass.readExcelCell(resolveTestDataFile(filePath), sheetName, cellRef);
}

/**
 * Reads a full row object identified by cell reference (e.g. "A2", "A4").
 * @param {string} filePath
 * @param {string} sheetName
 * @param {string} cellRef
 */
function readExcelRowByCell(filePath, sheetName, cellRef) {
  return BaseClass.getExcelRowByCellRef(resolveTestDataFile(filePath), sheetName, cellRef);
}

function pickField(record, keys) {
  for (const key of keys) {
    if (record[key] !== undefined && String(record[key]).trim() !== '') {
      return String(record[key]).trim();
    }
  }
  return '';
}

function normalizeDataTableEntries(dataTable) {
  const rawRows = dataTable.raw();
  if (!rawRows || rawRows.length === 0) {
    throw new Error('Cucumber DataTable is empty; expected fileName, sheetName, and cellRef.');
  }

  const firstRowLower = rawRows[0].map((c) => String(c || '').trim().toLowerCase());
  const headerKeys = ['filename', 'xlsxfile', 'excelfile', 'file', 'sheetname', 'sheet', 'cellref', 'cellreference', 'cell'];
  const looksLikeHeaderRow = firstRowLower.some((cell) => headerKeys.includes(cell));

  if (rawRows[0].length === 2 && !looksLikeHeaderRow) {
    // Support vertical key-value DataTable: | fileName | foo.xlsx | \n | sheetName | Sheet1 | \n | cellRef | A2 |
    const kv = {};
    for (const [k, v] of rawRows) {
      kv[String(k || '').trim().toLowerCase()] = String(v || '').trim();
    }
    return [
      {
        fileName: pickField(kv, ['filename', 'xlsxfile', 'excelfile', 'file']),
        sheetName: pickField(kv, ['sheetname', 'sheet']),
        cellRef: pickField(kv, ['cellref', 'cellreference', 'cell', 'cellrefs']),
      },
    ];
  }

  if (looksLikeHeaderRow) {
    return dataTable.hashes().map((entry) => {
      const lowered = Object.fromEntries(
        Object.entries(entry).map(([k, v]) => [String(k).trim().toLowerCase(), String(v || '').trim()])
      );
      return {
        fileName: pickField(lowered, ['filename', 'xlsxfile', 'excelfile', 'file']),
        sheetName: pickField(lowered, ['sheetname', 'sheet']),
        cellRef: pickField(lowered, ['cellref', 'cellreference', 'cell', 'cellrefs']),
      };
    });
  }

  // Fallback for headerless 3-column rows: | busSearchData.xlsx | Sheet1 | A2 |
  return rawRows.map((cols) => ({
    fileName: String(cols[0] || '').trim(),
    sheetName: String(cols[1] || '').trim(),
    cellRef: String(cols[2] || '').trim(),
  }));
}

/**
 * Parses a Cucumber DataTable with (fileName, sheetName, cellRef) entries—supporting
 * single or multiple rows (e.g. A2 and A4) or comma-separated cell references ("A2, A4").
 * @param {import('@cucumber/cucumber').DataTable} dataTable
 */
function readExcelFromDataTable(dataTable) {
  const entries = normalizeDataTableEntries(dataTable);
  const resolvedRows = [];

  for (const entry of entries) {
    if (!entry.fileName || !entry.cellRef) {
      throw new Error(
        `DataTable row must specify fileName and cellRef. Received: ${JSON.stringify(entry)}`
      );
    }
    const cellRefs = entry.cellRef
      .split(',')
      .map((ref) => ref.trim())
      .filter(Boolean);

    for (const ref of cellRefs) {
      resolvedRows.push(readExcelRowByCell(entry.fileName, entry.sheetName || undefined, ref));
    }
  }

  return {
    primaryRow: resolvedRows[0],
    rows: resolvedRows,
    cellValues: resolvedRows.map((r) => r._cellValue),
    testCaseId: resolvedRows[0].testCaseId || resolvedRows[0]._cellValue,
  };
}

/**
 * Applies a DataTable's Excel row(s) onto the Cucumber World instance.
 * @param {object} world
 * @param {import('@cucumber/cucumber').DataTable} dataTable
 */
function loadWorldExcelData(world, dataTable) {
  const result = readExcelFromDataTable(dataTable);
  world.excelRow = result.primaryRow;
  world.excelRows = result.rows;
  world.excelCellValues = result.cellValues;
  world.testCaseId = result.testCaseId;
  return result;
}

/**
 * Loads an Excel sheet indexed by testCaseId and returns rows, map, and a lookup helper.
 * @param {string} filePath
 * @param {string} [sheetName]
 */
function loadExcelMap(filePath, sheetName) {
  const resolvedPath = resolveTestDataFile(filePath);
  const rows = BaseClass.readExcelData(resolvedPath, sheetName);
  const byId = Object.fromEntries(rows.map((row) => [row.testCaseId, row]));

  function getRow(testCaseId) {
    const row = byId[testCaseId];
    if (!row) {
      throw new Error(
        `Test case "${testCaseId}" not found in "${resolvedPath}" (${sheetName || 'default'}).`
      );
    }
    return row;
  }

  return { rows, byId, getRow };
}

/**
 * Loads paired JSON and Excel test data files for a BDD feature suite.
 * @param {{ jsonFile: string, excelFile: string, sheetName?: string }} options
 */
function loadTestData({ jsonFile, excelFile, sheetName }) {
  const resolvedJsonPath = resolveTestDataFile(jsonFile);
  const jsonData = BaseClass.readJsonData(resolvedJsonPath);
  const { rows: excelRows, byId: excelDataById, getRow: getExcelRow } = loadExcelMap(
    excelFile,
    sheetName
  );

  function getJsonTestCase(testCaseId) {
    const testCase = jsonData.testCases && jsonData.testCases[testCaseId];
    if (!testCase) {
      throw new Error(`JSON test case "${testCaseId}" not found in "${resolvedJsonPath}".`);
    }
    return testCase;
  }

  return {
    jsonData,
    excelRows,
    excelDataById,
    getExcelRow,
    getJsonTestCase,
  };
}

module.exports = {
  TESTDATA_DIR,
  resolveTestDataFile,
  readJsonData,
  readExcelData,
  readExcelCell,
  readExcelRowByCell,
  readExcelFromDataTable,
  loadWorldExcelData,
  loadExcelMap,
  loadTestData,
};
