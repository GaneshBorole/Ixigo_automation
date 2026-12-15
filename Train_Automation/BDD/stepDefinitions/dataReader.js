// BDD/stepDefinitions/dataReader.js
const fs = require('fs');
const path = require('path');
const XLSX = require('xlsx');

function getTestDataPath(fileName) {
  const filePath = path.resolve(__dirname, '../../testdata', fileName);
  if (!fs.existsSync(filePath)) {
    throw new Error(`Test data file not found: ${filePath}`);
  }
  return filePath;
}

function readJson(fileName = 'trainTestData.json') {
  const filePath = getTestDataPath(fileName);
  return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
}

function readExcel(fileName = 'trainTestData.xlsx', sheetName = 'SearchData') {
  const filePath = getTestDataPath(fileName);
  const workbook = XLSX.readFile(filePath);
  const worksheet = workbook.Sheets[sheetName];

  if (!worksheet) {
    throw new Error(`Sheet "${sheetName}" not found in ${fileName}`);
  }

  return XLSX.utils.sheet_to_json(worksheet);
}

module.exports = {
  readJson,
  readExcel,
};