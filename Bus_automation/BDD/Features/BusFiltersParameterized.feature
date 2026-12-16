@TS_BusFilters_02 @REQ_Bus_02 @DataDriven
Feature: Bus Type and Fare Filters Testing (Excel & JSON Data Driven)
  As a user on the Ixigo bus search results page
  I want to filter buses by bus type and fare range using Excel DataTables (fileName, sheetName, cellRef)
  So that test data can be changed dynamically from the feature file

  @Positive @Excel @JSON
  Scenario Outline: Check whether the bus type filter shows the correct buses
    Given the user navigates to the bus results page for filters using Excel
      | fileName   | sheetName   | cellRef   |
      | <fileName> | <sheetName> | <cellRef> |
    When the user applies bus type filter using loaded Excel data
    Then the displayed bus results should match the bus type from loaded Excel data

    @TC_01
    Examples:
      | fileName            | sheetName  | cellRef |
      | busFiltersData.xlsx | BusFilters | A2      |

    @TC_02
    Examples:
      | fileName            | sheetName  | cellRef |
      | busFiltersData.xlsx | BusFilters | A3      |

    @TC_03
    Examples:
      | fileName            | sheetName  | cellRef |
      | busFiltersData.xlsx | BusFilters | A4      |

    @TC_09
    Examples:
      | fileName            | sheetName  | cellRef |
      | busFiltersData.xlsx | BusFilters | A10     |

  @TC_04 @Positive @Excel
  Scenario: Check whether selecting multiple bus types shows the correct results
    Given the user navigates to the bus results page for filters using Excel
      | fileName            | sheetName  | cellRef |
      | busFiltersData.xlsx | BusFilters | A5      |
    When the user applies multiple bus type filters using loaded Excel data
    Then the bus results should be filtered by both bus types from loaded Excel data

  @TC_05 @Positive @Excel @JSON
  Scenario: Check whether the selected bus type filter is highlighted
    Given the user navigates to the bus results page for filters using Excel
      | fileName            | sheetName  | cellRef |
      | busFiltersData.xlsx | BusFilters | A6      |
    When the user applies bus type filter using loaded Excel data
    Then the bus type filter should be visibly highlighted per JSON styles

  @Positive @Excel
  Scenario Outline: Check whether the minimum and maximum fare sliders can be adjusted
    Given the user navigates to the bus results page for filters using Excel
      | fileName   | sheetName   | cellRef   |
      | <fileName> | <sheetName> | <cellRef> |
    When the user adjusts the fare slider using loaded Excel data
    Then the fare slider value should change as expected from loaded Excel data

    @TC_06
    Examples:
      | fileName            | sheetName  | cellRef |
      | busFiltersData.xlsx | BusFilters | A7      |

    @TC_07
    Examples:
      | fileName            | sheetName  | cellRef |
      | busFiltersData.xlsx | BusFilters | A8      |

  @TC_08 @Positive @Excel
  Scenario: Check whether buses are displayed within the selected fare range
    Given the user navigates to the bus results page for filters using Excel
      | fileName            | sheetName  | cellRef |
      | busFiltersData.xlsx | BusFilters | A9      |
    When the user adjusts both fare sliders using loaded Excel data
    Then all displayed bus fares should fall within the selected slider range

  @TC_10 @Positive @Excel
  Scenario: Check whether the Clear All option resets all bus filters
    Given the user navigates to the bus results page for filters using Excel
      | fileName            | sheetName  | cellRef |
      | busFiltersData.xlsx | BusFilters | A11     |
    When the user applies bus type filter using loaded Excel data
    And the user resets all bus filters
    Then all bus filters should be cleared and the initial bus count restored
