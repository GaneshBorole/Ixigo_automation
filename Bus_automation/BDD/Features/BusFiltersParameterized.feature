@TS_BusFilters_02 @REQ_Bus_02 @DataDriven
Feature: Bus Type and Fare Filters Testing (Excel & JSON Data Driven)
  As a user on the Ixigo bus search results page
  I want to filter buses by bus type and fare range
  So that I can quickly narrow down buses matching my preferences

 @Positive @Excel @JSON
Scenario Outline: Check whether the bus type filter shows the correct buses
  Given the user navigates to the bus results page for filters test case "<testCaseId>"
  When the user applies bus type filter using Excel row "<testCaseId>"
  Then the displayed bus results should match the bus type in Excel row "<testCaseId>"

  @TC_01
  Examples:
    | testCaseId |
    | TC_01      |

  @TC_02
  Examples:
    | testCaseId |
    | TC_02      |

  @TC_03
  Examples:
    | testCaseId |
    | TC_03      |

  @TC_09
  Examples:
    | testCaseId |
    | TC_09      |

@TC_04 @Positive @Excel
Scenario Outline: Check whether selecting multiple bus types shows the correct results
  Given the user navigates to the bus results page for filters test case "<testCaseId>"
  When the user applies multiple bus type filters using Excel row "<testCaseId>"
  Then the bus results should be filtered by both bus types in Excel row "<testCaseId>"

  Examples:
    | testCaseId |
    | TC_04      |

@TC_05 @Positive @Excel @JSON
Scenario Outline: Check whether the selected bus type filter is highlighted
  Given the user navigates to the bus results page for filters test case "<testCaseId>"
  When the user applies bus type filter using Excel row "<testCaseId>"
  Then the bus type filter for "<testCaseId>" should be visibly highlighted per JSON styles

  Examples:
    | testCaseId |
    | TC_05      |

@Positive @Excel
Scenario Outline: Check whether the minimum and maximum fare sliders can be adjusted
  Given the user navigates to the bus results page for filters test case "<testCaseId>"
  When the user adjusts the fare slider using Excel row "<testCaseId>"
  Then the fare slider value should change as expected for "<testCaseId>"

  @TC_06
  Examples:
    | testCaseId |
    | TC_06      |

  @TC_07
  Examples:
    | testCaseId |
    | TC_07      |

@TC_08 @Positive @Excel
Scenario Outline: Check whether buses are displayed within the selected fare range
  Given the user navigates to the bus results page for filters test case "<testCaseId>"
  When the user adjusts both fare sliders using Excel row "<testCaseId>"
  Then all displayed bus fares should fall within the selected slider range

  Examples:
    | testCaseId |
    | TC_08      |

@TC_10 @Positive @Excel
Scenario Outline: Check whether the Clear All option resets all bus filters
  Given the user navigates to the bus results page for filters test case "<testCaseId>"
  When the user applies bus type filter using Excel row "<testCaseId>"
  And the user resets all bus filters
  Then all bus filters should be cleared and the initial bus count restored

  Examples:
    | testCaseId |
    | TC_10      |