@TS_BusBooking_05 @REQ_Bus_05 @DataDriven
Feature: Bus Seat Selection, Points, Passenger Details and Ticket Access (Excel & JSON Data Driven)
  As a user booking a bus on Ixigo
  I want to select seats, boarding and dropping points, enter passenger details, and access ticket tracking
  So that I can complete my bus booking workflow accurately

  @TC_01 @Positive @Excel
  Scenario Outline: Validate that Select Seats opens the seat layout
    Given the user navigates to the bus results page for booking test case "<testCaseId>"
    When the user opens the seat layout on the first bus
    Then the seat layout should be visible with available seats

    Examples:
      | testCaseId |
      | TC_01      |

  @TC_02 @Positive @Excel
  Scenario Outline: Validate that an available seat can be selected
    Given the user navigates to the bus results page for booking test case "<testCaseId>"
    When the user opens the seat layout and selects an available seat
    Then the selected seat count should update in the drawer

    Examples:
      | testCaseId |
      | TC_02      |

  @TC_03 @Negative @Excel
  Scenario Outline: Validate that a booked or unavailable seat cannot be selected
    Given the user navigates to the bus results page for booking test case "<testCaseId>"
    When the user attempts to select a booked or unavailable seat
    Then the booked seat should remain unselectable without showing Proceed

    Examples:
      | testCaseId |
      | TC_03      |

  @TC_04 @Positive @Excel
  Scenario Outline: Validate that the selected seat is reflected in the booking summary
    Given the user navigates to the bus results page for booking test case "<testCaseId>"
    When the user opens the seat layout and selects an available seat
    Then the selected seat fare and Proceed button should reflect in the booking summary

    Examples:
      | testCaseId |
      | TC_04      |

  @TC_05 @Positive @Excel
  Scenario Outline: Validate that a boarding point can be selected
    Given the user navigates to the bus results page for booking test case "<testCaseId>"
    When the user opens the seat layout and selects an available seat
    And the user selects a boarding point
    Then the boarding point should be selected

    Examples:
      | testCaseId |
      | TC_05      |

  @TC_06 @Positive @Excel
  Scenario Outline: Validate that a dropping point can be selected
    Given the user navigates to the bus results page for booking test case "<testCaseId>"
    When the user opens the seat layout and selects an available seat
    And the user selects a boarding point
    And the user selects a dropping point
    Then the dropping point should be selected and Proceed enabled

    Examples:
      | testCaseId |
      | TC_06      |

  @TC_07 @Positive @Excel @JSON
  Scenario Outline: Validate that the user can continue after entering valid passenger details
    Given the user navigates to the bus results page for booking test case "<testCaseId>"
    When the user proceeds to the passenger details page
    And the user enters passenger details using Excel row "<testCaseId>" and clicks Continue to Pay
    Then the booking flow should proceed past validation checks

    Examples:
      | testCaseId |
      | TC_07      |

  @TC_08 @Negative @Excel @JSON
  Scenario Outline: Validate that invalid or empty passenger details block continuation
    Given the user navigates to the bus results page for booking test case "<testCaseId>"
    When the user proceeds to the passenger details page
    And the user enters passenger details using Excel row "<testCaseId>" and clicks Continue to Pay
    Then the user should remain on the passenger details page per JSON expectations

    Examples:
      | testCaseId |
      | TC_08      |

  @TC_09 @Positive @Excel @JSON
  Scenario Outline: Validate that Trip Details and Fare Details summary are displayed
    Given the user navigates to the bus results page for booking test case "<testCaseId>"
    When the user proceeds to the passenger details page
    Then Trip Details and Fare Details summary should be visible per JSON expectations

    Examples:
      | testCaseId |
      | TC_09      |

  @TC_10 @Positive @JSON
  Scenario: Validate that Track Ticket access is available
    Given the user opens the Ixigo bus home page from booking JSON
    When the user accesses Track Ticket
    Then the Track Ticket link should be active on the bus portal
