import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import XLSX from 'xlsx';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const excelPath = path.join(__dirname, 'hotelData.xlsx');

const workbook = XLSX.readFile(excelPath);

const sheet1Data = XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]]);
const sheet2Data = XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[1]]);
const sheet3Data = XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[2]]);
const sheet4Data = XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[3]]);
const sheet5Data = XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[4]]);

fs.writeFileSync(path.join(__dirname, 'hotelData.json'), JSON.stringify(sheet1Data, null, 2));
fs.writeFileSync(path.join(__dirname, 'roomsGuestsData.json'), JSON.stringify(sheet2Data, null, 2));
fs.writeFileSync(path.join(__dirname, 'hotelFiltersData.json'), JSON.stringify(sheet3Data, null, 2));
fs.writeFileSync(path.join(__dirname, 'hotelSortData.json'), JSON.stringify(sheet4Data, null, 2));
fs.writeFileSync(path.join(__dirname, 'propertyFilterData.json'), JSON.stringify(sheet5Data, null, 2));

console.log('Sheet1 (Hotel Search):', sheet1Data);
console.log('Sheet2 (Rooms & Guests):', sheet2Data);
console.log('Sheet3 (Hotel Filters):', sheet3Data);
console.log('Sheet4 (Hotel Sort):', sheet4Data);
console.log('Sheet5 (Property & Amenity):', sheet5Data);
