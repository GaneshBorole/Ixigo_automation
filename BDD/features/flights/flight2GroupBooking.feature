Feature: Group Booking Navigation, Form Validation and Resilience (TC_GroupBooking_01)

  @TC_GroupBooking_01 @scenario2 @positive @static
  Scenario: Click Group Booking and click browser Back button
    Given the user opens the Ixigo homepage for Group Booking
    When the user clicks on "Group Booking"
    Then the Group Booking page should open
    When the user clicks the browser Back button
    Then browser Back behavior should match whether Group Booking opened in a new tab

  @TC_GroupBooking_02 @scenario2 @positive @static
  Scenario: Open Group Booking page and click ixigo logo in header
    Given the user opens the Flight2 Group Booking page directly
    When the user clicks the ixigo logo in the header
    Then the user should be navigated to the Ixigo homepage

  @TC_GroupBooking_03 @scenario2 @positive @static
  Scenario: Press Ctrl and click Group Booking and switch to new tab
    Given the user opens the Ixigo homepage for Group Booking
    When the user presses Ctrl and clicks on "Group Booking"
    Then the user switches to the newly opened Group Booking tab

  @TC_GroupBooking_04 @scenario2 @positive @static
  Scenario: Open flights in mobile view, open menu and tap Group Booking
    Given the user opens "https://www.ixigo.com/flights" in mobile view
    When the user opens the mobile menu if present and taps "Group Booking"
    Then the mobile Group Booking page should open

  @TC_GroupBooking_05 @scenario2 @positive @parameterized
  Scenario: Open Group Booking with invalid source query parameter
    When the user opens "https://www.ixigo.com/support/group?p=invalid_source_123"
    Then the Group Booking page should load with status 200 and visible form

  @TC_GroupBooking_06 @scenario2 @negative @static
  Scenario: Disconnect internet, click Group Booking, reconnect and reload
    Given the user opens the Ixigo homepage for Group Booking
    When the user disconnects the internet
    And the user clicks on "Group Booking"
    Then an offline error should be displayed
    When the user reconnects the internet and reloads the page
    Then the Group Booking page should load after reload

  @scenario2 @positive @csv
  Scenario Outline: CSV Data-Driven Positive Group Booking (<testCaseId>)
    Then positive group booking validation should succeed for CSV test case "<testCaseId>"

    Examples:
      | testCaseId    |
      | S2_CSV_POS_01 |
      | S2_CSV_POS_02 |
      | S2_CSV_POS_03 |

  @scenario2 @negative @csv
  Scenario Outline: CSV Data-Driven Negative Group Booking (<testCaseId>)
    Then negative group booking validation should fail safely for CSV test case "<testCaseId>"

    Examples:
      | testCaseId    |
      | S2_CSV_NEG_01 |
      | S2_CSV_NEG_02 |
      | S2_CSV_NEG_03 |

  @scenario2 @positive @json
  Scenario Outline: JSON Data-Driven Positive Group Booking (<testCaseId>)
    Then positive group booking validation should succeed for JSON test case "<testCaseId>"

    Examples:
      | testCaseId     |
      | S2_JSON_POS_01 |
      | S2_JSON_POS_02 |
      | S2_JSON_POS_03 |

  @scenario2 @negative @json
  Scenario Outline: JSON Data-Driven Negative Group Booking (<testCaseId>)
    Then negative group booking validation should fail safely for JSON test case "<testCaseId>"

    Examples:
      | testCaseId     |
      | S2_JSON_NEG_01 |
      | S2_JSON_NEG_02 |
      | S2_JSON_NEG_03 |

  @scenario2 @positive @parameterized
  Scenario Outline: Parameterized Positive Group Booking Inquiry (<tripType> - <passengers> pax)
    Given the user opens the Group Booking page directly
    When the user enters parameterized group booking details trip "<tripType>", origin "<origin>", destination "<destination>", passengers "<passengers>", email "<email>", phone "<phone>"
    Then the parameterized group booking form should retain origin "<origin>", destination "<destination>", passengers "<passengers>" and email "<email>"

    Examples:
      | tripType   | origin | destination | passengers | email                    | phone      |
      | One Way    | Pune   | Delhi       | 14         | rahul.patil@example.com  | 9876543210 |
      | Round Trip | Mumbai | Bengaluru   | 20         | corporate@example.com    | 9123456789 |

  @scenario2 @negative @parameterized
  Scenario Outline: Parameterized Negative Group Booking Validation (<caseLabel>)
    Given the user opens the Group Booking page directly
    When the user enters parameterized group booking details trip "One Way", origin "<origin>", destination "<destination>", passengers "<passengers>", email "<email>", phone "<phone>"
    Then the group booking form should detect invalid input for "<caseLabel>" and stay on the group page

    Examples:
      | caseLabel             | origin | destination | passengers | email          | phone      |
      | empty_required_fields |        |             |            |                |            |
      | invalid_email_format  | Pune   | Delhi       | 12         | not-an-email   | 9876543210 |
      | zero_passengers       | Pune   | Delhi       | 0          | test@gmail.com | 123        |
