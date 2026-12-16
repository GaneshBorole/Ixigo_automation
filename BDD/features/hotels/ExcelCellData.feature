@excel_cell_data
Feature: Dynamic Excel Cell Data Fetching

  @positive @excel_tc_01
  Scenario: Search hotel using dynamic Excel cell references
    When user searches hotels using Excel data table
      | fileName                | sheetName    | cellRef |
      | IxigoHotelTestData.xlsx | HotelSearch  | B2      |
      | IxigoHotelTestData.xlsx | HotelSearch  | B4      |
      | IxigoHotelTestData.xlsx | HotelFilters | B2      |
      | hotelData.xlsx          | Sheet1       | A2      |
    Then all fetched Excel hotel searches should open results
