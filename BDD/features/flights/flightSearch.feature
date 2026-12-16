Feature: Flight Search Functionality (REQ_Flight_01)

  @TC_FightSearch_01 @scenario1 @positive @parameterized
  Scenario: Validate one-way domestic flight search with valid details
    Given the user opens the Ixigo Flight Search page
    When the user selects Trip Type "One Way"
    And the user enters Origin city "Pune" with airport code "PNQ"
    And the user enters Destination city "Delhi" with airport code "DEL"
    And the user selects Departure date "20-Dec-2026"
    And the user selects 1 Adult, 0 Children, 0 Infants and "Economy" cabin class
    And the user clicks the Search button
    Then one-way flight search results from "PNQ" to "DEL" for date "20122026" with 1 adult and class "e" should be displayed with fares and timings

  @TC_FightSearch_02 @scenario1 @positive @parameterized
  Scenario: Validate selecting Return date after One Way switches to Round Trip and searches
    Given the user opens the Ixigo Flight Search page
    When the user selects Trip Type "One Way"
    And the user enters Origin city "Pune" with airport code "PNQ"
    And the user enters Destination city "Delhi" with airport code "DEL"
    And the user selects Departure date "20-Dec-2026"
    And the user selects Return date "25-Dec-2026"
    Then the Trip Type should automatically switch to "Round Trip"
    When the user clicks the Search button
    Then round-trip flight search results from "PNQ" to "DEL" for departure "20122026" and return "25122026" should be displayed with fares and timings

  @TC_FightSearch_03 @scenario1 @positive @parameterized
  Scenario: Validate Round Trip flight search with 1 Traveller Economy
    Given the user opens the Ixigo Flight Search page
    When the user selects Trip Type "Round Trip"
    And the user enters Origin city "Pune" with airport code "PNQ"
    And the user enters Destination city "Delhi" with airport code "DEL"
    And the user selects Departure date "20-Dec-2026"
    And the user selects Return date "25-Dec-2026"
    And the user keeps 1 Traveller and "Economy" cabin class
    And the user clicks the Search button
    Then round-trip flight search results from "PNQ" to "DEL" for departure "20122026" and return "25122026" should be displayed with fares and timings

  @TC_FightSearch_04 @scenario1 @negative @parameterized
  Scenario: Validate identical PNQ entered in To and From blocks search
    Given the user opens the Ixigo Flight Search page
    When the user selects Trip Type "One Way"
    And the user enters Destination city "Pune" with airport code "PNQ"
    And the user enters Origin city "Pune" with airport code "PNQ"
    Then the error message "Departure and arrival airports cannot be the same" should be displayed and search should remain blocked

  @TC_FightSearch_05 @scenario1 @positive @static
  Scenario: Validate Swap icon swaps From (PNQ) and To (DEL) cities
    Given the user opens the Ixigo Flight Search page
    When the user enters Origin city "Pune" with airport code "PNQ"
    And the user enters Destination city "Delhi" with airport code "DEL"
    And the user clicks the Swap icon between Origin and Destination
    Then Origin should display "DEL" and Destination should display "PNQ"

  @TC_FightSearch_06 @scenario1 @positive @parameterized
  Scenario: Validate round-trip international flight search with valid details
    Given the user opens the Ixigo Flight Search page
    When the user selects Trip Type "Round Trip"
    And the user enters Origin city "Delhi" with airport code "DEL"
    And the user enters Destination city "Dubai" with airport code "DXB"
    And the user selects Departure date "20-Dec-2026"
    And the user selects Return date "25-Dec-2026"
    And the user keeps 1 Traveller and "Economy" cabin class
    And the user clicks the Search button
    Then round-trip flight search results from "DEL" to "DXB" for departure "20122026" and return "25122026" should be displayed with fares and timings

  @TC_FightSearch_07 @scenario1 @negative @static
  Scenario: Validate past dates cannot be selected in the departure calendar
    Given the user opens the Ixigo Flight Search page
    Then past dates should be disabled and unselectable in the departure calendar

  @scenario1 @positive @csv
  Scenario: CSV Data-Driven Positive Flight Search (All Positive CSV Inputs)
    Given the user opens the Ixigo Flight Search page
    When the user executes all "positive" flight search inputs from CSV

  @scenario1 @negative @csv
  Scenario: CSV Data-Driven Negative Flight Search (All Negative CSV Inputs)
    Given the user opens the Ixigo Flight Search page
    Then negative flight search validation should block all "negative" inputs from CSV

  @scenario1 @positive @json
  Scenario Outline: JSON Data-Driven Positive Flight Search (<testCaseId>)
    Given the user opens the Ixigo Flight Search page
    When the user executes positive flight search from JSON test case "<testCaseId>"
    Then the flight search results page should match JSON test case "<testCaseId>"

    Examples:
      | testCaseId     |
      | S1_JSON_POS_01 |
      | S1_JSON_POS_02 |
      | S1_JSON_POS_03 |

  @scenario1 @negative @json
  Scenario Outline: JSON Data-Driven Negative Flight Search (<testCaseId>)
    Given the user opens the Ixigo Flight Search page
    Then negative flight search validation should block search for JSON test case "<testCaseId>"

    Examples:
      | testCaseId     |
      | S1_JSON_NEG_01 |
      | S1_JSON_NEG_02 |
      | S1_JSON_NEG_03 |

  @scenario1 @positive @parameterized
  Scenario Outline: Parameterized Positive Flight Search (<originCode> to <destinationCode>)
    Given the user opens the Ixigo Flight Search page
    When the user selects Trip Type "<tripType>"
    And the user enters Origin city "<originCity>" with airport code "<originCode>"
    And the user enters Destination city "<destinationCity>" with airport code "<destinationCode>"
    And the user selects Departure date "<departureDate>"
    And the user selects <adults> Adult, 0 Children, 0 Infants and "<cabinClass>" cabin class
    And the user clicks the Search button
    Then one-way flight search results from "<originCode>" to "<destinationCode>" for date "<expectedDate>" with <adults> adult and class "e" should be displayed with fares and timings

    Examples:
      | tripType | originCity | originCode | destinationCity | destinationCode | departureDate | adults | cabinClass | expectedDate |
      | One Way  | Pune       | PNQ        | Delhi           | DEL             | 20-Dec-2026   | 1      | Economy    | 20122026     |
      | One Way  | Mumbai     | BOM        | Bengaluru       | BLR             | 22-Dec-2026   | 1      | Economy    | 22122026     |

  @scenario1 @negative @parameterized
  Scenario Outline: Parameterized Negative Same-City Validation (<cityName> - <airportCode>)
    Given the user opens the Ixigo Flight Search page
    When the user selects Trip Type "One Way"
    And the user enters Destination city "<cityName>" with airport code "<airportCode>"
    And the user enters Origin city "<cityName>" with airport code "<airportCode>"
    Then the error message "Departure and arrival airports cannot be the same" should be displayed and search should remain blocked

    Examples:
      | cityName | airportCode |
      | Pune     | PNQ         |
      | Mumbai   | BOM         |

  @scenario1 @positive @excel
  Scenario: Excel DataTable-Driven Positive Flight Search Across Sheets and Files
    Given the user opens the Ixigo Flight Search page
    When the user executes flight search from Excel data table:
      | fileName                | sheetName        | cellRef |
      | flightSearch_data.xlsx  | PositiveCases    | A2      |
      | flightSearch_data.xlsx  | PositiveCases    | A4      |
      | flightSearch_extra.xlsx | DomesticRoutes   | A2      |
      | flightSearch_extra.xlsx | ValidationRoutes | A2      |

  @scenario1 @negative @excel
  Scenario: Excel DataTable-Driven Negative Flight Search Across Sheets and Files
    Given the user opens the Ixigo Flight Search page
    Then negative flight search validation should block all Excel data table entries:
      | fileName                | sheetName        | cellRef |
      | flightSearch_data.xlsx  | NegativeCases    | A2      |
      | flightSearch_data.xlsx  | NegativeCases    | A4      |
      | flightSearch_extra.xlsx | ValidationRoutes | A4      |
