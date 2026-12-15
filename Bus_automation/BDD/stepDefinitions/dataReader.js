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
  loadExcelMap,
  loadTestData,
};
