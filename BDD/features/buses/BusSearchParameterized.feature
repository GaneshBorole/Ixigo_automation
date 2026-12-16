@TS_BusSearch_01 @REQ_Bus_01 @DataDriven
Feature: Bus Search Functional Testing (Excel & JSON Data Driven)
  As a user on Ixigo Buses
  I want all bus search scenarios to be driven by Excel DataTables (fileName, sheetName, cellRef) and JSON test data
  So that test inputs and expected validations can be changed dynamically from the feature file

  Background:
    Given the user is on the Ixigo bus search page

  @TC_01 @Positive @Excel @JSON
  Scenario: Check whether the buses are displayed for valid source and destination
    Given the user loads bus search test data from Excel
      | fileName           | sheetName | cellRef |
      | busSearchData.xlsx | Sheet1    | A2      |
    When the user searches for buses using loaded Excel data
    Then the bus search results page should be displayed per JSON expectations

  @Negative @Excel @JSON
  Scenario Outline: Check whether the search is blocked when source or destination city is kept empty
    Given the user loads bus search test data from Excel
      | fileName   | sheetName   | cellRef   |
      | <fileName> | <sheetName> | <cellRef> |
    When the user selects single city using loaded Excel data
    And the user clicks the search button
    Then the user should remain on the bus search page
    And the expected city error message from JSON should be displayed

    @TC_02
    Examples:
      | fileName           | sheetName | cellRef |
      | busSearchData.xlsx | Sheet1    | A3      |

    @TC_03
    Examples:
      | fileName           | sheetName | cellRef |
      | busSearchData.xlsx | Sheet1    | A4      |

  @TC_04 @Negative @Excel @JSON
  Scenario: Check whether the same sourceCity and destinationCity cannot be searched
    Given the user loads bus search test data from Excel
      | fileName           | sheetName | cellRef |
      | busSearchData.xlsx | Sheet1    | A5      |
    When the user enters identical source and destination cities using loaded Excel data
    Then the exact main city suggestion from loaded Excel data should not be shown
    When the user clicks the search button
    Then the user should remain on the bus search page
    And the expected city error message from JSON should be displayed

  @Positive @Excel
  Scenario Outline: Check that city suggestions appear while typing in source or destination field
    Given the user loads bus search test data from Excel
      | fileName   | sheetName   | cellRef   |
      | <fileName> | <sheetName> | <cellRef> |
    When the user types city search text using loaded Excel data
    Then the city suggestions dropdown should show matching results from loaded Excel data

    @TC_05
    Examples:
      | fileName           | sheetName | cellRef |
      | busSearchData.xlsx | Sheet1    | A6      |
      | busSearchData.xlsx | Sheet1    | A7      |

    @TC_06
    Examples:
      | fileName           | sheetName | cellRef |
      | busSearchData.xlsx | Sheet1    | A8      |
      | busSearchData.xlsx | Sheet1    | A9      |
      | busSearchData.xlsx | Sheet1    | A10     |

  @TC_07 @Positive @Excel
  Scenario: Check whether the source and destination swap control exchanges the cities
    Given the user loads bus search test data from Excel
      | fileName           | sheetName | cellRef |
      | busSearchData.xlsx | Sheet1    | A11     |
    And the user selects source and destination cities using loaded Excel data
    When the user clicks the swap cities control
    Then the source and destination cities should be exchanged

  @Positive @Excel @JSON
  Scenario Outline: Verify that quick date option selects the expected journey date
    Given the user loads bus search test data from Excel
      | fileName   | sheetName   | cellRef   |
      | <fileName> | <sheetName> | <cellRef> |
    When the user clicks the quick date option using loaded Excel data
    Then the journey date input should match the offset from JSON

    @TC_08
    Examples:
      | fileName           | sheetName | cellRef |
      | busSearchData.xlsx | Sheet1    | A12     |

    @TC_09
    Examples:
      | fileName           | sheetName | cellRef |
      | busSearchData.xlsx | Sheet1    | A13     |

  @TC_10 @Negative @Validation @Excel @JSON
  Scenario: Verify that the user cannot select a past journey date
    Given the user loads bus search test data from Excel
      | fileName           | sheetName | cellRef |
      | busSearchData.xlsx | Sheet1    | A14     |
    When the user opens the journey calendar and clicks a past date
    Then the past date cell should be disabled per JSON styles and the journey date should remain unchanged
    And the user should remain on the bus search page

  @TC_JSON_Route @Positive @JSON
  Scenario Outline: Validate bus search flow directly from JSON test data
    When the user searches for buses using JSON test case "<testCaseId>"
    Then the bus search results page should be displayed per JSON expectations

    Examples:
      | testCaseId |
      | TC_01      |
