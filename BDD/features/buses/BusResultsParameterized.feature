@TS_BusResults_04 @REQ_Bus_04 @DataDriven
Feature: Bus Result Sorting and Display Testing (Excel & JSON Data Driven)
  As a user on the Ixigo bus search results page
  I want to sort bus results and inspect details using Excel DataTables (fileName, sheetName, cellRef)
  So that Excel file, sheet, and cell references can be switched dynamically from the feature file

  @Positive @Excel @JSON
  Scenario Outline: Validate bus results sorting controls order buses properly
    Given the user navigates to the bus results page for results using Excel
      | fileName   | sheetName   | cellRef   |
      | <fileName> | <sheetName> | <cellRef> |
    When the user sorts bus results using loaded Excel data
    Then the sorted bus results should be ordered and highlighted from loaded Excel data

    @TC_01
    Examples:
      | fileName            | sheetName  | cellRef |
      | busResultsData.xlsx | BusResults | A2      |

    @TC_03
    Examples:
      | fileName            | sheetName  | cellRef |
      | busResultsData.xlsx | BusResults | A4      |

    @TC_04
    Examples:
      | fileName            | sheetName  | cellRef |
      | busResultsData.xlsx | BusResults | A5      |

    @TC_05
    Examples:
      | fileName            | sheetName  | cellRef |
      | busResultsData.xlsx | BusResults | A6      |

    @TC_06
    Examples:
      | fileName            | sheetName  | cellRef |
      | busResultsData.xlsx | BusResults | A7      |

  @TC_02 @Positive @Excel
  Scenario: Validate that clicking Price sort toggles sort order
    Given the user navigates to the bus results page for results using Excel
      | fileName            | sheetName  | cellRef |
      | busResultsData.xlsx | BusResults | A3      |
    When the user toggles the sort option twice using loaded Excel data
    Then the bus fares should reverse between ascending and descending order

  @Positive @Excel @JSON
  Scenario Outline: Validate bus card information fields are displayed on results
    Given the user navigates to the bus results page for results using Excel
      | fileName   | sheetName   | cellRef   |
      | <fileName> | <sheetName> | <cellRef> |
    Then the bus card details should be displayed per JSON expectations

    @TC_07
    Examples:
      | fileName            | sheetName  | cellRef |
      | busResultsData.xlsx | BusResults | A8      |

    @TC_08
    Examples:
      | fileName            | sheetName  | cellRef |
      | busResultsData.xlsx | BusResults | A9      |

    @TC_09
    Examples:
      | fileName            | sheetName  | cellRef |
      | busResultsData.xlsx | BusResults | A10     |

  @TC_10 @Positive @Excel
  Scenario: Validate that Bus details expands additional bus information
    Given the user navigates to the bus results page for results using Excel
      | fileName            | sheetName  | cellRef |
      | busResultsData.xlsx | BusResults | A11     |
    When the user expands Bus details on the first bus card
    Then additional bus details content should be visible
