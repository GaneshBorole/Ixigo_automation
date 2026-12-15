@TS_BusResults_04 @REQ_Bus_04 @DataDriven
Feature: Bus Result Sorting and Display Testing (Excel & JSON Data Driven)
  As a user on the Ixigo bus search results page
  I want to sort bus results and inspect operator, journey, fare, and seat details
  So that I can compare bus options accurately

  @Positive @Excel @JSON
  Scenario Outline: Validate bus results sorting controls order buses properly
    Given the user navigates to the bus results page for results test case "<testCaseId>"
    When the user sorts bus results using Excel row "<testCaseId>"
    Then the sorted bus results should be ordered and highlighted for "<testCaseId>"

    @TC_01
    Examples:
      | testCaseId |
      | TC_01      |

    @TC_03
    Examples:
      | testCaseId |
      | TC_03      |

    @TC_04
    Examples:
      | testCaseId |
      | TC_04      |

    @TC_05
    Examples:
      | testCaseId |
      | TC_05      |

    @TC_06
    Examples:
      | testCaseId |
      | TC_06      |

  @TC_02 @Positive @Excel
  Scenario Outline: Validate that clicking Price sort toggles sort order
    Given the user navigates to the bus results page for results test case "<testCaseId>"
    When the user toggles the sort option twice using Excel row "<testCaseId>"
    Then the bus fares should reverse between ascending and descending order

    Examples:
      | testCaseId |
      | TC_02      |

  @Positive @Excel @JSON
  Scenario Outline: Validate bus card information fields are displayed on results
    Given the user navigates to the bus results page for results test case "<testCaseId>"
    Then the bus card details should be displayed for "<testCaseId>" per JSON expectations

    @TC_07
    Examples:
      | testCaseId |
      | TC_07      |

    @TC_08
    Examples:
      | testCaseId |
      | TC_08      |

    @TC_09
    Examples:
      | testCaseId |
      | TC_09      |

  @TC_10 @Positive @Excel
  Scenario Outline: Validate that Bus details expands additional bus information
    Given the user navigates to the bus results page for results test case "<testCaseId>"
    When the user expands Bus details on the first bus card
    Then additional bus details content should be visible

    Examples:
      | testCaseId |
      | TC_10      |
