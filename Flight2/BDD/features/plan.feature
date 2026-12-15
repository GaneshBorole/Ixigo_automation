Feature: Ixigo Plan Destination Discovery

  @TC_Plan_01 @scenario4 @positive @static
  Scenario: Navigate to Plan from Flights, check title, header elements and header links
    Given the user navigates from Flights to the Plan page
    Then the Plan page title should contain "Trip Planner AI"
    And all Plan page header elements should be visible and navigating Flights, Hotels, Trains and Buses returns to Plan

  @TC_Plan_02 @scenario4 @positive @parameterized
  Scenario: Change From origin to Pune and Delhi, compare cards and hover link
    Given the user opens the Plan page directly
    Then the default From origin and first 3 destination cards should be visible
    When the user changes Plan From origin to "Pun" selecting "Pune" in "INDIA"
    Then the first destination card should link to "/plan/" with origin "Pune"
    When the user changes Plan From origin to "Delhi" selecting "Delhi" in "INDIA"
    Then the updated destination cards should reflect origin "Delhi"

  @TC_Plan_03 @scenario4 @positive @static
  Scenario: Select Travel month March, open first card, verify URL and heading, and go Back
    Given the user opens the Plan page directly
    When the user checks all 12 listed months and selects "March"
    And the user clicks the first destination card on Plan
    Then the destination detail page should display a matching URL and heading
    When the user clicks browser Back from the destination page
    Then the user should return to the Plan page

  @TC_Plan_04 @scenario4 @positive @static
  Scenario: Verify Popular, International, Domestic, and Visa-free filters
    Given the user opens the Plan page directly
    Then the Popular filter section should be visible
    When the user selects the "International" filter chip
    Then all displayed destination cards should be outside "INDIA"
    When the user deselects "International" and selects "Domestic"
    Then all displayed destination cards should be within "INDIA"
    When the user deselects "Domestic", selects "Visa-free", and then deselects "Visa-free"
    Then the "Visa-free" filter chip should be deselected

  @TC_Plan_05 @scenario4 @positive @static
  Scenario: Verify Budget slider, Travel time slider, Weather & AQI, Beaches chip and Clear All
    Given the user opens the Plan page directly
    When the user sets Budget slider from step 2 to 4 and Travel time slider from 0 to 5
    And the user toggles each Weather & AQI option one by one
    And the user selects the "Beaches" category chip
    Then filtered destination cards should be displayed
    When the user clicks "Clear All" on Plan filters
    Then the Budget and Travel time sliders should reset to defaults

  @TC_Plan_06 @scenario4 @negative @static
  Scenario: Verify conflicting filters show empty state, relaxing filters updates, and Clear All resets
    Given the user opens the Plan page directly
    When the user applies conflicting filters Domestic, Visa-free, Budget 0-1K, Travel time 0-1hr, Snow, and Beaches
    Then the empty destinations message should be visible
    When the user relaxes filters and clicks "Clear All"
    Then destination cards should be displayed again with sliders reset

  @scenario4 @positive @csv
  Scenario Outline: CSV Data-Driven Positive Plan Discovery (<testCaseId>)
    Given the user opens the Plan page directly
    Then positive Plan discovery should succeed for CSV test case "<testCaseId>"

    Examples:
      | testCaseId    |
      | S4_CSV_POS_01 |
      | S4_CSV_POS_02 |
      | S4_CSV_POS_03 |

  @scenario4 @negative @csv
  Scenario Outline: CSV Data-Driven Negative Plan Filter & Origin Check (<testCaseId>)
    Given the user opens the Plan page directly
    Then negative Plan validation should show expected empty state for CSV test case "<testCaseId>"

    Examples:
      | testCaseId    |
      | S4_CSV_NEG_01 |
      | S4_CSV_NEG_02 |
      | S4_CSV_NEG_03 |

  @scenario4 @positive @json
  Scenario Outline: JSON Data-Driven Positive Plan Discovery (<testCaseId>)
    Given the user opens the Plan page directly
    Then positive Plan discovery should succeed for JSON test case "<testCaseId>"

    Examples:
      | testCaseId     |
      | S4_JSON_POS_01 |
      | S4_JSON_POS_02 |
      | S4_JSON_POS_03 |

  @scenario4 @negative @json
  Scenario Outline: JSON Data-Driven Negative Plan Filter & Origin Check (<testCaseId>)
    Given the user opens the Plan page directly
    Then negative Plan validation should show expected empty state for JSON test case "<testCaseId>"

    Examples:
      | testCaseId     |
      | S4_JSON_NEG_01 |
      | S4_JSON_NEG_02 |
      | S4_JSON_NEG_03 |

  @scenario4 @positive @parameterized
  Scenario Outline: Parameterized Positive Plan Origin Selection (<city>)
    Given the user opens the Plan page directly
    When the user changes Plan From origin to "<query>" selecting "<city>" in "INDIA"
    Then the Plan destination card should reflect origin "<city>"

    Examples:
      | query | city   |
      | Pun   | Pune   |
      | Mum   | Mumbai |

  @scenario4 @negative @parameterized
  Scenario Outline: Parameterized Negative Plan Origin Suggestion Check (<invalidQuery>)
    Given the user opens the Plan page directly
    Then searching Plan From origin "<invalidQuery>" for "<cityMatch>" in "INDIA" should yield 0 suggestions

    Examples:
      | invalidQuery | cityMatch    |
      | @@@###       | NoSuchCity   |
      | ZZZ999XXX    | InvalidPlace |
