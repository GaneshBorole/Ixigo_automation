import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import XLSX from 'xlsx';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Create new Excel workbook
const workbook = XLSX.utils.book_new();

// Scenario 1 - Hotel Filters
const hotelFiltersData = [
  ['TC_ID', 'Destination', 'Filter', 'Expected'],
  ['filter_tc_01', 'Pune', 'Best Price Guarantee', 'Active in URL'],
  ['filter_tc_02', 'Pune', 'Free Cancellation', 'Filtered results displayed'],
  ['filter_tc_03', 'Pune', '5 Star', 'Filtered results displayed'],
  ['filter_tc_04', 'Pune', '4 Star', 'Filtered results displayed'],
  ['filter_tc_05', 'Pune', 'Best Price Guarantee OFF', 'Not active in URL'],
];

// Scenario 2 - Hotel Search
const hotelSearchData = [
  ['TC_ID', 'Destination', 'Suggestion', 'Expected'],
  ['functional_tc_01', 'Pune', 'Pune', 'Pune results displayed'],
  ['functional_tc_02', 'Baner', 'Baner', 'Baner results displayed'],
  ['functional_tc_03', 'Mumbai', 'Mumbai', 'Mumbai results displayed'],
  ['functional_tc_04', 'Jaipur', 'Jaipur', 'Jaipur results displayed'],
  ['functional_tc_05', 'Xyzqw12345', '', 'Error or stay on search page'],
];

// Scenario 3 - Hotel Sorting and Rating Filters
const hotelSortData = [
  ['TC_ID', 'Option', 'Expected'],
  ['sort_tc_01', 'Price High to Low', 'Sorted results displayed'],
  ['sort_tc_02', 'Highest First', 'Sorted results displayed'],
  ['sort_tc_03', 'Excellent: 8+', 'Filtered results displayed'],
  ['sort_tc_04', 'Very Good: 7+', 'Filtered results displayed'],
  ['sort_tc_05', '!!!!!!', 'Results page should not open'],
];

// Scenario 4 - Property Search and Amenity Filters
const propertyAmenityData = [
  ['TC_ID', 'Destination', 'Filter', 'Expected'],
  ['prop_tc_01', 'Red Fox', 'Hotel Search', 'Results or details page should open'],
  ['prop_tc_02', 'Pune', 'Couple Friendly', 'Filtered results displayed'],
  ['prop_tc_03', 'Pune', 'Free Breakfast', 'Filtered results displayed'],
  ['prop_tc_04', 'Pune', 'Pay At Hotel', 'Filtered results displayed'],
  ['prop_tc_05', '12345', 'Invalid destination', 'Results page should not open'],
];

// Scenario 5 - Rooms and Guests Selection
const roomsGuestsData = [
  ['TC_ID', 'City', 'Rooms', 'Adults', 'Expected'],
  ['guests_tc_01', 'Pune', 2, '', 'Rooms count should be 2'],
  ['guests_tc_02', 'Pune', 1, 3, '1 room and 3 adults'],
  ['guests_tc_03', 'Pune', 2, 3, '2 rooms and 3 adults'],
  ['guests_tc_04', 'Mumbai', 2, 4, '2 rooms and 4 adults'],
  ['guests_tc_05', 'Pune', 1, '', 'Rooms count should not become 0'],
];

// Convert array data into worksheets
const sheet1 = XLSX.utils.aoa_to_sheet(hotelFiltersData);
const sheet2 = XLSX.utils.aoa_to_sheet(hotelSearchData);
const sheet3 = XLSX.utils.aoa_to_sheet(hotelSortData);
const sheet4 = XLSX.utils.aoa_to_sheet(propertyAmenityData);
const sheet5 = XLSX.utils.aoa_to_sheet(roomsGuestsData);

// Add worksheets to workbook
XLSX.utils.book_append_sheet(workbook, sheet1, 'HotelFilters');
XLSX.utils.book_append_sheet(workbook, sheet2, 'HotelSearch');
XLSX.utils.book_append_sheet(workbook, sheet3, 'HotelSort');
XLSX.utils.book_append_sheet(workbook, sheet4, 'PropertyAndAmenity');
XLSX.utils.book_append_sheet(workbook, sheet5, 'RoomsAndGuests');

// Make sure TestData folder exists and write Excel file
const dataDir = path.join(__dirname, 'TestData');
fs.mkdirSync(dataDir, { recursive: true });
const filePath = path.join(dataDir, 'IxigoHotelTestData.xlsx');

XLSX.writeFile(workbook, filePath);

console.log('Ixigo Hotel Excel Created Successfully!');
console.log('5 Sheets Created with 25 Test Cases');
