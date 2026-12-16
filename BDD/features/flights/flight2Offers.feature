Feature: Ixigo Offers Page Listing, Category Tabs and Filters (TC_Offers_01)

  @TC_Offers_01_01 @scenario6 @positive @static
  Scenario: Validate Offers option in the header opens the Offers page with correct title
    Given the user navigates from the Flights header to the Offers page
    Then the Offers page URL should contain "/offers" and title should be "ixigo Offers | Flight, Train, Bus and Hotel Deals"

  @TC_Offers_01_02 @scenario6 @positive @static
  Scenario: Validate breadcrumb is displayed and Home opens the ixigo home page
    Given the user opens the Offers page directly
    Then the Offers breadcrumb should be visible
    When the user clicks Home in the Offers breadcrumb
    Then the browser should navigate to the Ixigo home page from Offers

  @TC_Offers_01_03 @scenario6 @positive @static
  Scenario: Validate offer category tabs (All Offers, Flights, Trains, Hotels, Buses) are displayed
    Given the user opens the Offers page directly
    Then all Offers category tabs should be visible

  @TC_Offers_01_04 @scenario6 @positive @parameterized
  Scenario: Validate the Flights tab displays only flight offers and updates the URL
    Given the user opens the Offers page directly
    When the user selects the "Flights" offers category tab
    Then the Offers URL should contain "/offers/tag/flight-offers" and all offer badges should be "Flights"

  @TC_Offers_01_05 @scenario6 @positive @parameterized
  Scenario: Validate the Hotels tab displays only hotel offers
    Given the user opens the Offers page directly
    When the user selects the "Hotels" offers category tab
    Then the Offers URL should contain "/offers/tag/hotels" and all offer badges should be "Hotels"

  @TC_Offers_01_06 @scenario6 @positive @parameterized
  Scenario: Validate Journey Type filter Domestic displays only domestic offers
    Given the user opens the Offers page directly
    When the user selects Offers Journey Type "Domestic"
    Then the Offers Journey Type "Domestic" should be active with domestic offers displayed

  @TC_Offers_01_07 @scenario6 @positive @parameterized
  Scenario: Validate Journey Type filter International displays only international offers
    Given the user opens the Offers page directly
    When the user selects Offers Journey Type "International"
    Then the Offers Journey Type "International" should be active with international offers displayed

  @TC_Offers_01_08 @scenario6 @positive @parameterized
  Scenario: Validate Popular Banks filter HDFC Bank displays only matching offers
    Given the user opens the Offers page directly
    When the user selects Popular Bank filter "HDFC Bank" on Offers
    Then only offers matching "HDFC" should be displayed

  @TC_Offers_01_09 @scenario6 @negative @static
  Scenario: Validate no offers found message is displayed when selected filters return no offers
    Given the user opens the Offers page directly
    When the user combines bank filter "Indian Bank" with Journey Type "International" on Offers
    Then the no offers found message should be visible with zero offer cards

  @scenario6 @positive @csv
  Scenario Outline: CSV Data-Driven Positive Offers Filter Check (<testCaseId>)
    Given the user opens the Offers page directly
    Then positive Offers filter flow should succeed for CSV test case "<testCaseId>"

    Examples:
      | testCaseId    |
      | S6_CSV_POS_01 |
      | S6_CSV_POS_02 |
      | S6_CSV_POS_03 |

  @scenario6 @negative @csv
  Scenario Outline: CSV Data-Driven Negative Offers Validation (<testCaseId>)
    Given the user opens the Offers page directly
    Then negative Offers validation should handle CSV test case "<testCaseId>"

    Examples:
      | testCaseId    |
      | S6_CSV_NEG_01 |
      | S6_CSV_NEG_02 |
      | S6_CSV_NEG_03 |

  @scenario6 @positive @json
  Scenario Outline: JSON Data-Driven Positive Offers Filter Check (<testCaseId>)
    Given the user opens the Offers page directly
    Then positive Offers filter flow should succeed for JSON test case "<testCaseId>"

    Examples:
      | testCaseId     |
      | S6_JSON_POS_01 |
      | S6_JSON_POS_02 |
      | S6_JSON_POS_03 |

  @scenario6 @negative @json
  Scenario Outline: JSON Data-Driven Negative Offers Validation (<testCaseId>)
    Given the user opens the Offers page directly
    Then negative Offers validation should handle JSON test case "<testCaseId>"

    Examples:
      | testCaseId     |
      | S6_JSON_NEG_01 |
      | S6_JSON_NEG_02 |
      | S6_JSON_NEG_03 |

  @scenario6 @positive @parameterized
  Scenario Outline: Parameterized Positive Offers Category Filter (<categoryTab>)
    Given the user opens the Offers page directly
    When the user selects the "<categoryTab>" offers category tab
    Then the Offers URL should contain "<expectedUrlPart>" and all offer badges should be "<expectedBadge>"

    Examples:
      | categoryTab | expectedUrlPart           | expectedBadge |
      | Flights     | /offers/tag/flight-offers | Flights       |
      | Hotels      | /offers/tag/hotels        | Hotels        |

  @scenario6 @negative @parameterized
  Scenario Outline: Parameterized Negative Invalid Offer Tag Route Redirect (<invalidRoute>)
    Given the user opens an invalid Offers route "<invalidRoute>"
    Then the browser should redirect away from "<invalidRoute>" to the base Offers page

    Examples:
      | invalidRoute                |
      | /offers/tag/invalid-tag-123 |
      | /offers/tag/nonexistent-999 |
