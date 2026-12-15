@TS_BusSearch_01 @REQ_Bus_01 @DataDriven
Feature: Bus Search Functional Testing (Excel & JSON Data Driven)
  As a user on Ixigo Buses
  I want all bus search scenarios to be driven by Excel and JSON test data
  So that test inputs and expected validations can be maintained outside the test code

  Background:
    Given the user is on the Ixigo bus search page

  @TC_01 @Positive @Excel @JSON
  Scenario Outline: Check whether the buses are displayed for valid source and destination
    When the user searches for buses using Excel row "<testCaseId>"
    Then the bus search results page should be displayed per JSON expectations

    Examples:
      | testCaseId |
      | TC_01      |

  @Negative @Excel @JSON
  Scenario Outline: Check whether the search is blocked when source or destination city is kept empty
    When the user selects single city using Excel row "<testCaseId>"
    And the user clicks the search button
    Then the user should remain on the bus search page
    And the expected city error message for "<testCaseId>" from JSON should be displayed

    @TC_02
    Examples:
      | testCaseId |
      | TC_02      |

    @TC_03
    Examples:
      | testCaseId |
      | TC_03      |

  @TC_04 @Negative @Excel @JSON
  Scenario Outline: Check whether the same sourceCity and destinationCity cannot be searched
    When the user enters identical source and destination cities using Excel row "<testCaseId>"
    Then the exact main city suggestion from Excel row "<testCaseId>" should not be shown
    When the user clicks the search button
    Then the user should remain on the bus search page
    And the expected city error message for "<testCaseId>" from JSON should be displayed

    Examples:
      | testCaseId |
      | TC_04      |

  @Positive @Excel
  Scenario Outline: Check that city suggestions appear while typing in source or destination field
    When the user types city search text using Excel row "<testCaseId>"
    Then the city suggestions dropdown should show matching results from Excel row "<testCaseId>"

    @TC_05
    Examples:
      | testCaseId |
      | TC_05_A    |
      | TC_05_B    |

    @TC_06
    Examples:
      | testCaseId |
      | TC_06_A    |
      | TC_06_B    |
      | TC_06_C    |

  @TC_07 @Positive @Excel
  Scenario Outline: Check whether the source and destination swap control exchanges the cities
    Given the user selects source and destination cities using Excel row "<testCaseId>"
    When the user clicks the swap cities control
    Then the source and destination cities should be exchanged

    Examples:
      | testCaseId |
      | TC_07      |

  @Positive @Excel @JSON
  Scenario Outline: Verify that quick date option selects the expected journey date
    When the user clicks the quick date option using Excel row "<testCaseId>"
    Then the journey date input should match the offset for "<testCaseId>" from JSON

    @TC_08
    Examples:
      | testCaseId |
      | TC_08      |

    @TC_09
    Examples:
      | testCaseId |
      | TC_09      |

  @TC_10 @Negative @Validation @JSON
  Scenario: Verify that the user cannot select a past journey date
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
