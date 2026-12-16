import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import XLSX from 'xlsx';
import { BaseClass } from '../BDD/pages/BaseLibrary/BaseClass.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const PROJECT_ROOT = path.resolve(__dirname, '..');
const TEST_DATA_ROOT = path.join(PROJECT_ROOT, 'TestData');
const VERTICAL_DIRS = ['trains', 'buses', 'flights', 'hotels'];

/**
 * Resolve a test data file across root TestData/, vertical folders (trains, buses, flights, hotels),
 * project-relative paths, or TEST_DATA_DIR override.
 * @param {string} filePath
 */
function resolveDataPath(filePath) {
  const input = String(filePath || '').trim();
  if (!input) throw new Error('Test data file path must not be empty.');
  if (path.isAbsolute(input)) return input;

  const customDir = process.env.TEST_DATA_DIR;
  if (customDir) {
    const cleanRel = input.replace(/^testData[/\\](?:(trains|buses|flights|hotels)[/\\])?/i, '');
    const customCandidate = path.resolve(customDir, cleanRel);
    if (fs.existsSync(customCandidate)) return customCandidate;
    return path.resolve(customDir, input);
  }

  const stripped = input.replace(/^testData[/\\](?:(trains|buses|flights|hotels)[/\\])?/i, '');
  const candidates = [
    path.resolve(PROJECT_ROOT, input),
    path.resolve(TEST_DATA_ROOT, stripped),
    ...VERTICAL_DIRS.map((v) => path.resolve(TEST_DATA_ROOT, v, stripped)),
  ];

  const found = candidates.find((candidate) => fs.existsSync(candidate));
  if (!found) {
    throw new Error(`Test data file "${input}" not found. Checked: ${candidates.join(', ')}`);
  }
  return found;
}

const resolveTestDataFile = resolveDataPath;

function normalizeCellRef(cellRef) {
  const normalized = String(cellRef || '').trim().toUpperCase();
  if (!/^[A-Z]+\d+$/.test(normalized)) {
    throw new Error(`Invalid Excel cell reference "${cellRef}". Expected format like A2 or A4.`);
  }
  return normalized;
}

function getWorksheet(filePath, sheetName) {
  const resolvedPath = resolveDataPath(filePath);
  const workbook = XLSX.readFile(resolvedPath);
  const targetSheetName = sheetName ? String(sheetName).trim() : workbook.SheetNames[0];
  const worksheet = workbook.Sheets[targetSheetName];
  if (!worksheet) {
    throw new Error(
      `Sheet "${targetSheetName}" not found in "${resolvedPath}". Available sheets: ${workbook.SheetNames.join(', ')}`
    );
  }
  return { resolvedPath, targetSheetName, worksheet };
}

function readJson(filePath = 'trainTestData.json') {
  const resolvedPath = resolveDataPath(filePath);
  return JSON.parse(fs.readFileSync(resolvedPath, 'utf-8'));
}

const readJsonData = readJson;

function readExcel(filePath = 'trainTestData.xlsx', sheetName) {
  const { worksheet } = getWorksheet(filePath, sheetName);
  return XLSX.utils.sheet_to_json(worksheet, { defval: '' });
}

const readExcelData = readExcel;

function readExcelCell(filePath, sheetName, cellRef) {
  const { worksheet, resolvedPath } = getWorksheet(filePath, sheetName);
  const normalizedCell = normalizeCellRef(cellRef);
  const cell = worksheet[normalizedCell];
  if (!cell || cell.v === undefined || cell.v === null) {
    throw new Error(
      `Cell "${normalizedCell}" is empty or not found in sheet "${sheetName}" (${resolvedPath})`
    );
  }
  return String(cell.v);
}

function readExcelRowByCell(filePath, sheetName, cellRef) {
  const resolvedPath = resolveDataPath(filePath);
  const { worksheet, targetSheetName } = getWorksheet(resolvedPath, sheetName);
  const normalizedCell = normalizeCellRef(cellRef);
  const cell = worksheet[normalizedCell];
  if (!cell || cell.v === undefined || cell.v === null) {
    throw new Error(
      `Cell "${normalizedCell}" is empty or not found in sheet "${targetSheetName}" (${resolvedPath})`
    );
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
      rowData[header] =
        rowCell && rowCell.v !== undefined && rowCell.v !== null ? String(rowCell.v) : '';
    }
  }

  // Spread rowData at top level to support bus callers using row.testCaseId alongside row._cellValue / row.row
  return {
    ...BaseClass.getExcelRowByCellRef(resolvedPath, targetSheetName, normalizedCell),
    ...rowData,
    fileName: path.basename(resolvedPath),
    sheetName: targetSheetName,
    cell: normalizedCell,
    value: String(cell.v),
    row: rowData,
  };
}

function pickField(record, candidates) {
  for (const [key, val] of Object.entries(record)) {
    if (candidates.includes(key.trim().toLowerCase()) && val !== undefined && String(val).trim() !== '') {
      return String(val).trim();
    }
  }
  return '';
}

function normalizeDataTableEntries(dataTable) {
  const rawRows = dataTable.raw();
  if (!rawRows || rawRows.length === 0) {
    throw new Error('Cucumber DataTable is empty; expected fileName, sheetName, and cell.');
  }

  const firstRowLower = rawRows[0].map((c) => String(c || '').trim().toLowerCase());
  const headerKeys = ['filename', 'xlsxfile', 'excelfile', 'file', 'xlsxfilename', 'sheetname', 'sheet', 'cellref', 'cellreference', 'cell', 'cellrefs'];
  const looksLikeHeaderRow = firstRowLower.some((cell) => headerKeys.includes(cell));

  if (rawRows[0].length === 2 && !looksLikeHeaderRow) {
    const kv = {};
    for (const [k, v] of rawRows) {
      kv[String(k || '').trim().toLowerCase()] = String(v || '').trim();
    }
    return [
      {
        fileName: pickField(kv, ['filename', 'xlsxfile', 'excelfile', 'file', 'xlsxfilename']),
        sheetName: pickField(kv, ['sheetname', 'sheet']),
        cellRef: pickField(kv, ['cellref', 'cellreference', 'cell', 'cellrefs']),
      },
    ];
  }

  if (looksLikeHeaderRow) {
    return dataTable.hashes().map((entry) => ({
      fileName: pickField(entry, ['filename', 'xlsxfile', 'excelfile', 'file', 'xlsxfilename']),
      sheetName: pickField(entry, ['sheetname', 'sheet']),
      cellRef: pickField(entry, ['cellref', 'cellreference', 'cell', 'cellrefs']),
    }));
  }

  return rawRows.map((cols) => ({
    fileName: String(cols[0] || '').trim(),
    sheetName: String(cols[1] || '').trim(),
    cellRef: String(cols[2] || '').trim(),
  }));
}

function readExcelCellsFromDataTable(dataTable) {
  return normalizeDataTableEntries(dataTable).map(({ fileName, sheetName, cellRef }) => {
    const normalized = normalizeCellRef(cellRef);
    return {
      fileName,
      sheetName,
      cell: normalized,
      value: readExcelCell(fileName, sheetName, normalized),
    };
  });
}

function readExcelRowsFromDataTable(dataTable) {
  return normalizeDataTableEntries(dataTable).map(({ fileName, sheetName, cellRef }) =>
    readExcelRowByCell(fileName, sheetName, cellRef)
  );
}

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

function loadWorldExcelData(world, dataTable) {
  const result = readExcelFromDataTable(dataTable);
  world.excelRow = result.primaryRow;
  world.excelRows = result.rows;
  world.excelCellValues = result.cellValues;
  world.testCaseId = result.testCaseId;
  return result;
}

function loadExcelMap(filePath, sheetName) {
  const resolvedPath = resolveDataPath(filePath);
  const rows = readExcelData(resolvedPath, sheetName);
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

function loadTestData({ jsonFile, excelFile, sheetName }) {
  const resolvedJsonPath = resolveDataPath(jsonFile);
  const jsonData = readJsonData(resolvedJsonPath);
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

function getDataPathsFromFeature(featureFileName) {
  const candidates = [
    path.join(PROJECT_ROOT, 'BDD', 'features', 'trains', featureFileName),
    ...VERTICAL_DIRS.map((v) => path.join(PROJECT_ROOT, 'BDD', 'features', v, featureFileName)),
  ];
  const featurePath = candidates.find((p) => fs.existsSync(p));
  if (!featurePath) {
    throw new Error(`Feature file not found: ${featureFileName}`);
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

function getCellDataTableFromFeature(featureFileName, tagName) {
  const candidates = [
    path.join(PROJECT_ROOT, 'BDD', 'features', 'trains', featureFileName),
    ...VERTICAL_DIRS.map((v) => path.join(PROJECT_ROOT, 'BDD', 'features', v, featureFileName)),
  ];
  const featurePath = candidates.find((p) => fs.existsSync(p));
  if (!featurePath) {
    throw new Error(`Feature file not found: ${featureFileName}`);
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
      const cells = line.slice(1, -1).split('|').map((c) => c.trim());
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

export {
  resolveDataPath,
  resolveTestDataFile,
  readJson,
  readJsonData,
  readExcel,
  readExcelData,
  readExcelCell,
  readExcelRowByCell,
  readExcelCellsFromDataTable,
  readExcelRowsFromDataTable,
  readExcelFromDataTable,
  loadWorldExcelData,
  loadExcelMap,
  loadTestData,
  getDataPathsFromFeature,
  getCellDataTableFromFeature,
};
