Feature: Group Booking Passengers and Form (TC_GroupBooking_02)

  @TC_GroupBooking_02_01 @scenario3 @positive @static
  Scenario: Verify the Adults count options in Travellers & Class
    Given the user opens the Ixigo Flights page for passenger checks
    When the user opens the Travellers & Class selector
    Then the Adults options should be "1" through "9" and the Create Group Booking link should be visible

  @TC_GroupBooking_02_02 @scenario3 @positive @parameterized
  Scenario: Verify that 9 passengers is accepted as a normal booking
    Given the user opens the Ixigo Flights page for passenger checks
    When the user enters Origin city "Pune" with airport code "PNQ"
    And the user enters Destination city "Delhi" with airport code "DEL"
    And the user selects Departure date "20-Dec-2026"
    And the user selects 9 Adults and "Economy" cabin class
    Then 9 Travellers should be accepted as a normal flight booking on the Flights page

  @TC_GroupBooking_02_03 @scenario3 @positive @parameterized
  Scenario: Verify the group form accepts valid details
    Given the user opens the Ixigo Flights page for passenger checks
    When the user opens Travellers & Class and clicks Create Group Booking
    And the user fills group form details with origin "Pune", destination "Delhi", passengers "12", name "Rahul Patil", mobile "9876543210", email "rahul.patil@example.com"
    Then the group booking form should retain passengers "12", mobile "9876543210", email "rahul.patil@example.com" and name "Rahul Patil"

  @TC_GroupBooking_02_04 @scenario3 @positive @static
  Scenario: Verify filled group form reaches pre-submit state gated by Turnstile
    Given the user opens the Group Booking page directly
    When the user fills the direct group booking form with origin "Pune", destination "Delhi", passengers "12", name "Rahul Patil", mobile "9876543210", email "rahul.patil@example.com"
    Then the group booking Submit button should be enabled and guarded by Cloudflare Turnstile

  @TC_GroupBooking_02_05 @scenario3 @positive @parameterized
  Scenario: Verify search with 9 adults on a one-way route
    Given the user opens the Ixigo Flights page for passenger checks
    When the user enters Origin city "Pune" with airport code "PNQ"
    And the user enters Destination city "Delhi" with airport code "DEL"
    And the user selects Departure date "20-Dec-2026"
    And the user selects 9 Adults and "Economy" cabin class
    And the user clicks the Search button
    Then flight search results for route "PNQ" to "DEL" departure "20122026" with 9 adults should be displayed with fares and timings

  @TC_GroupBooking_02_06 @scenario3 @positive @parameterized
  Scenario: Verify a round trip with 9 passengers (end-to-end)
    Given the user opens the Ixigo Flights page for passenger checks
    When the user selects Trip Type "Round Trip"
    And the user enters Origin city "Pune" with airport code "PNQ"
    And the user enters Destination city "Goa" with airport code "GOI"
    And the user selects Departure date "20-Dec-2026"
    And the user selects Return date "27-Dec-2026"
    And the user selects 9 Adults and "Economy" cabin class
    And the user clicks the Search button
    Then round-trip flight search results for route "PNQ" to "GOI" departure "20122026" return "27122026" with 9 adults should be displayed with fares and timings

  @scenario3 @positive @csv
  Scenario Outline: CSV Data-Driven Positive 9-Adult Search (<testCaseId>)
    Given the user opens the Ixigo Flights page for passenger checks
    Then positive 9-passenger booking should succeed for CSV test case "<testCaseId>"

    Examples:
      | testCaseId    |
      | S3_CSV_POS_01 |
      | S3_CSV_POS_02 |
      | S3_CSV_POS_03 |

  @scenario3 @negative @csv
  Scenario Outline: CSV Data-Driven Negative Passenger & Route Check (<testCaseId>)
    Given the user opens the Ixigo Flights page for passenger checks
    Then negative passenger booking validation should block CSV test case "<testCaseId>"

    Examples:
      | testCaseId    |
      | S3_CSV_NEG_01 |
      | S3_CSV_NEG_02 |
      | S3_CSV_NEG_03 |

  @scenario3 @positive @json
  Scenario Outline: JSON Data-Driven Positive 9-Adult Search (<testCaseId>)
    Given the user opens the Ixigo Flights page for passenger checks
    Then positive 9-passenger booking should succeed for JSON test case "<testCaseId>"

    Examples:
      | testCaseId     |
      | S3_JSON_POS_01 |
      | S3_JSON_POS_02 |
      | S3_JSON_POS_03 |

  @scenario3 @negative @json
  Scenario Outline: JSON Data-Driven Negative Passenger & Route Check (<testCaseId>)
    Given the user opens the Ixigo Flights page for passenger checks
    Then negative passenger booking validation should block JSON test case "<testCaseId>"

    Examples:
      | testCaseId     |
      | S3_JSON_NEG_01 |
      | S3_JSON_NEG_02 |
      | S3_JSON_NEG_03 |

  @scenario3 @negative @parameterized
  Scenario Outline: Parameterized Negative Adult Count Boundary (<adultsCount> Adults)
    Given the user opens the Ixigo Flights page for passenger checks
    When the user opens the Travellers & Class selector
    Then Adults option "<adultsCount>" should not be selectable in normal booking

    Examples:
      | adultsCount |
      | 0           |
      | 10          |

  @scenario3 @negative @static
  Scenario: Static Validation of 9-Adult Limit and Create Group Booking Redirect Prompt
    Given the user opens the Ixigo Flights page for passenger checks
    When the user opens the Travellers & Class selector
    Then Adults option "10" should not be selectable in normal booking
    And Adults option "0" should not be selectable in normal booking
