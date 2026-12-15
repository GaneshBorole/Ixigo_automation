@TS_BusDiscovery_03 @REQ_Bus_03 @DataDriven
Feature: Bus departure time, boarding point, dropping point, and operator discovery
  As a user browsing bus search results
  I want to filter buses by departure time, route points, and operator
  So that I can find buses matching my preferences

  @Positive @Excel @JSON
  Scenario Outline: Verify buses match the selected departure time
    Given the user navigates to the bus results page for discovery test case "<testCaseId>"
    When the user selects departure time filter using Excel row "<testCaseId>"
    Then all displayed buses should depart within the time window for "<testCaseId>" from JSON

    Examples:
      | testCaseId |
      | TC_01      |
      | TC_02      |
      | TC_03      |
      | TC_04      |

  @Positive @Excel
  Scenario Outline: Select a popular boarding or dropping point
    Given the user navigates to the bus results page for discovery test case "<testCaseId>"
    When the user selects the popular filter tab and option using Excel row "<testCaseId>"
    Then the selected popular filter pill should be active and Clear All enabled

    Examples:
      | testCaseId |
      | TC_05      |

  @Positive @Excel
  Scenario Outline: Verify results match the selected boarding or dropping point
    Given the user navigates to the bus results page for discovery test case "<testCaseId>"
    When the user selects the popular filter tab and option using Excel row "<testCaseId>"
    Then the filtered bus count should reflect the selected boarding or dropping point

    Examples:
      | testCaseId |
      | TC_06      |

  @Positive @Excel
  Scenario Outline: Display available bus operators
    Given the user navigates to the bus results page for discovery test case "<testCaseId>"
    When the user opens the popular tab using Excel row "<testCaseId>"
    Then available operators should be displayed under the tab

    Examples:
      | testCaseId |
      | TC_07      |

  @Positive @Excel
  Scenario Outline: Filter bus results by operator
    Given the user navigates to the bus results page for discovery test case "<testCaseId>"
    When the user selects an operator available in the current results using Excel row "<testCaseId>"
    Then the displayed bus cards should match the selected operator

    Examples:
      | testCaseId |
      | TC_08      |

  @Positive @Excel
  Scenario Outline: Expand boarding and dropping point sections
    Given the user navigates to the bus results page for discovery test case "<testCaseId>"
    When the user expands sidebar discovery sections using Excel row "<testCaseId>"
    Then both sidebar discovery sections should remain visible

    Examples:
      | testCaseId |
      | TC_09      |

  @Positive @Excel
  Scenario Outline: Clear all discovery filters
    Given the user navigates to the bus results page for discovery test case "<testCaseId>"
    When the user selects departure time filter using Excel row "<testCaseId>"
    And the user clears all discovery filters
    Then all discovery filters should be cleared and the initial bus count restored

    Examples:
      | testCaseId |
      | TC_10      |
