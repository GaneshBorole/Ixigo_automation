Feature: Plan Trip Navigation and Filters (TC_PlanTrip_01)

  @TC_PlanTrip_01_01 @scenario5 @positive @static
  Scenario: Verify the Plan option in the More menu
    When the user checks the header More menu on the Flights page
    Then the Plan option should be visible and point to the Plan page

  @TC_PlanTrip_01_02 @scenario5 @positive @static
  Scenario: Verify navigation to the Plan page
    Given the user navigates from Flights to the Plan page
    Then the Plan page title should contain "Trip Planner AI"
    And destination cards should be displayed on the Plan page

  @TC_PlanTrip_01_03 @scenario5 @positive @static
  Scenario: Verify the Plan page header
    Given the user opens the Plan page directly
    Then all Plan page header elements should be visible

  @TC_PlanTrip_01_04 @scenario5 @positive @static
  Scenario: Verify the default From location
    Given the user opens the Plan page directly
    Then the default From field on Plan should display a populated location

  @TC_PlanTrip_01_05 @scenario5 @positive @parameterized
  Scenario: Verify selecting Pune in From updates the cards
    Given the user opens the Plan page directly
    When the user changes Plan From origin to "Pun" selecting "Pune" in "INDIA"
    Then the first destination card should link to "/plan/" with origin "Pune"

  @TC_PlanTrip_01_06 @scenario5 @positive @parameterized
  Scenario: Verify the Travel month filter and Search
    Given the user opens the Plan page directly
    When the user selects Travel month "December" and clicks Plan Search
    Then Travel month should show "December" and destination cards should be displayed

  @scenario5 @positive @csv
  Scenario Outline: CSV Data-Driven Positive Plan Trip Flow (<testCaseId>)
    Given the user opens the Plan page directly
    Then positive Plan Trip flow should succeed for CSV test case "<testCaseId>"

    Examples:
      | testCaseId    |
      | S5_CSV_POS_01 |
      | S5_CSV_POS_02 |
      | S5_CSV_POS_03 |

  @scenario5 @negative @csv
  Scenario Outline: CSV Data-Driven Negative Plan Trip Validation (<testCaseId>)
    Given the user opens the Plan page directly
    Then negative Plan Trip validation should block CSV test case "<testCaseId>"

    Examples:
      | testCaseId    |
      | S5_CSV_NEG_01 |
      | S5_CSV_NEG_02 |
      | S5_CSV_NEG_03 |

  @scenario5 @positive @json
  Scenario Outline: JSON Data-Driven Positive Plan Trip Flow (<testCaseId>)
    Given the user opens the Plan page directly
    Then positive Plan Trip flow should succeed for JSON test case "<testCaseId>"

    Examples:
      | testCaseId     |
      | S5_JSON_POS_01 |
      | S5_JSON_POS_02 |
      | S5_JSON_POS_03 |

  @scenario5 @negative @json
  Scenario Outline: JSON Data-Driven Negative Plan Trip Validation (<testCaseId>)
    Given the user opens the Plan page directly
    Then negative Plan Trip validation should block JSON test case "<testCaseId>"

    Examples:
      | testCaseId     |
      | S5_JSON_NEG_01 |
      | S5_JSON_NEG_02 |
      | S5_JSON_NEG_03 |

  @scenario5 @negative @parameterized
  Scenario Outline: Parameterized Negative Plan Trip Invalid Month Check (<invalidMonth>)
    Given the user opens the Plan page directly
    Then Travel month option "<invalidMonth>" should not exist on Plan Trip

    Examples:
      | invalidMonth   |
      | InvalidMonth13 |
      | Month00        |

  @scenario5 @negative @static
  Scenario: Static Validation of Empty Origin Input and Invalid Travel Month on Plan Trip
    Given the user opens the Plan page directly
    Then empty From origin input on Plan Trip should retain default location
    And Travel month option "InvalidMonth13" should not exist on Plan Trip
