Feature: Flight Tracker Pro Navigation and Route Validation

  @positive @flight-tracker @data-driven @excel
  Scenario: User can open Domestic Airlines pages from Flight Tracker Pro
    Given the user is on the ixigo Flight Status page
    Then the user can navigate to each Domestic Airline listed in Excel sheet "DomesticAirlines"

  @positive @flight-tracker @navigation
  Scenario: User can navigate to Trains from the Flight Tracker Pro top bar
    Given the user is on the ixigo Flight Status page
    When the user clicks the top navigation vertical from JSON test data
    Then the user should be navigated to the expected vertical URL from JSON test data

  @positive @flight-tracker @parameterized
  Scenario: User can open Flight Tracker Pro airline status and web check-in links
    Given the user is on the ixigo Flight Status page
    Then the user can open each quick link from the parameterized data table:
      | linkText                | expectedUrlPattern                                  |
      | Air India Flight Status | ixigo\.com/airlines/air-india-ai/flight-status      |
      | Indigo Web Check-in     | ixigo\.com/airlines/indigo-6e/web-checkin           |

  @positive @flight-tracker @parameterized
  Scenario: User can switch cleanly across Flight Tracker Pro tabs
    Given the user is on the ixigo Flight Status page
    Then switching to each Flight Tracker tab should display the expected input count:
      | tabName    | expectedInputs |
      | Route      | 2              |
      | Scheduled  | 1              |
      | Flight No. | 2              |

  @negative @flight-tracker @validation
  Scenario: Search is not allowed when Departure and Arrival Airports are empty on Route tab
    Given the user is on the ixigo Flight Status page
    When the user switches to the Route tab and clicks Search with empty airports
    But the browser should remain on the Flight Status page with empty route inputs

  @negative @flight-tracker @parameterized
  Scenario: Special characters in Departure Airport do not trigger a valid route search
    Given the user is on the ixigo Flight Status page
    When the user attempts route search with invalid departure inputs from data table:
      | invalidDeparture |
      | @@@###           |
      | $$$%%%           |
      | ***123           |
    But the browser should remain on the Flight Status page without a valid route

  @negative @flight-tracker @validation
  Scenario: Search is not allowed when Airline and Flight Number are empty on Flight No tab
    Given the user is on the ixigo Flight Status page
    When the user clicks Search with empty Airline and Flight Number
    But the browser should remain on the Flight Status page without flight results
