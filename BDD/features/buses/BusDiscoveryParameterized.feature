@TS_BusDiscovery_03 @REQ_Bus_03 @DataDriven
Feature: Bus departure time, boarding point, dropping point, and operator discovery
  As a user browsing bus search results
  I want to filter buses by departure time, route points, and operator using Excel DataTables
  So that Excel file, sheet, and cell references can be switched dynamically from the feature file

  @Positive @Excel @JSON
  Scenario Outline: Verify buses match the selected departure time
    Given the user navigates to the bus results page for discovery using Excel
      | fileName   | sheetName   | cellRef   |
      | <fileName> | <sheetName> | <cellRef> |
    When the user selects departure time filter using loaded Excel data
    Then all displayed buses should depart within the time window from JSON

    @TC_01
    Examples:
      | fileName              | sheetName    | cellRef |
      | busDiscoveryData.xlsx | BusDiscovery | A2      |

    @TC_02
    Examples:
      | fileName              | sheetName    | cellRef |
      | busDiscoveryData.xlsx | BusDiscovery | A3      |

    @TC_03
    Examples:
      | fileName              | sheetName    | cellRef |
      | busDiscoveryData.xlsx | BusDiscovery | A4      |

    @TC_04
    Examples:
      | fileName              | sheetName    | cellRef |
      | busDiscoveryData.xlsx | BusDiscovery | A5      |

  @TC_05 @Positive @Excel
  Scenario: Select a popular boarding or dropping point
    Given the user navigates to the bus results page for discovery using Excel
      | fileName              | sheetName    | cellRef |
      | busDiscoveryData.xlsx | BusDiscovery | A6      |
    When the user selects the popular filter tab and option using loaded Excel data
    Then the selected popular filter pill should be active and Clear All enabled

  @TC_06 @Positive @Excel
  Scenario: Verify results match the selected boarding or dropping point
    Given the user navigates to the bus results page for discovery using Excel
      | fileName              | sheetName    | cellRef |
      | busDiscoveryData.xlsx | BusDiscovery | A7      |
    When the user selects the popular filter tab and option using loaded Excel data
    Then the filtered bus count should reflect the selected boarding or dropping point

  @TC_07 @Positive @Excel
  Scenario: Display available bus operators
    Given the user navigates to the bus results page for discovery using Excel
      | fileName              | sheetName    | cellRef |
      | busDiscoveryData.xlsx | BusDiscovery | A8      |
    When the user opens the popular tab using loaded Excel data
    Then available operators should be displayed under the tab

  @TC_08 @Positive @Excel
  Scenario: Filter bus results by operator
    Given the user navigates to the bus results page for discovery using Excel
      | fileName              | sheetName    | cellRef |
      | busDiscoveryData.xlsx | BusDiscovery | A9      |
    When the user selects an operator available in the current results using loaded Excel data
    Then the displayed bus cards should match the selected operator

  @TC_09 @Positive @Excel
  Scenario: Expand boarding and dropping point sections
    Given the user navigates to the bus results page for discovery using Excel
      | fileName              | sheetName    | cellRef |
      | busDiscoveryData.xlsx | BusDiscovery | A10     |
    When the user expands sidebar discovery sections using loaded Excel data
    Then both sidebar discovery sections should remain visible

  @TC_10 @Positive @Excel
  Scenario: Clear all discovery filters
    Given the user navigates to the bus results page for discovery using Excel
      | fileName              | sheetName    | cellRef |
      | busDiscoveryData.xlsx | BusDiscovery | A11     |
    When the user selects departure time filter using loaded Excel data
    And the user clears all discovery filters
    Then all discovery filters should be cleared and the initial bus count restored
