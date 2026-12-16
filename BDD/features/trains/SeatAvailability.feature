Feature: Ixigo Train Seat Availability Check (TC_SeatAvail_05 / REQ_Train_05)

  Background:
    Given I am on the ixigo Seat Availability page

  @SEAT_01 @positive
  Scenario: Seat Availability page opens from the feature tile
    When I open the ixigo Trains page and click the Seat Availability feature tile
    Then the Seat Availability search page should open

  @SEAT_02 @SEAT_03 @SEAT_04 @SEAT_05 @positive @data-driven @parameterized @json-driven
  Scenario Outline: User can check seat availability for different travel classes
    When I search seat availability using route from JSON
    And I select the "<classKey>" travel class from JSON
    Then seat availability details should load for "<classKey>" class

    Examples:
      | classKey |
      | sleeper  |
      | ac3Tier  |
      | chairCar |
      | ac2Tier  |

  @SEAT_06 @positive @excel-driven
  Scenario: Fare is shown along with seat availability
    When I search seat availability using row 1 from Excel sheet "Routes"
    Then fare should be displayed with the seat availability

  @SEAT_07 @positive @json-driven
  Scenario: Availability is shown in a proper status format
    When I search seat availability using route from JSON
    Then availability should be displayed in a valid status format

  @SEAT_08 @positive @json-driven
  Scenario: Availability updates when the travel class is changed
    When I search seat availability using route from JSON
    And I switch travel class from "sleeper" to "ac3Tier" using JSON
    Then seat availability should update for the selected class

  @SEAT_09 @negative @json-driven
  Scenario: Availability is not checked when origin and destination are empty
    When I click Check Availability with empty origin and destination
    But the Seat Availability validation error "emptyOriginError" from JSON should appear

  @SEAT_10 @negative @excel-driven
  Scenario: Same origin and destination station is rejected
    When I submit same origin and destination from row 1 of Excel sheet "InvalidRoutes"
    But the same station validation error from row 1 of Excel sheet "InvalidRoutes" should appear

  @SEAT_11 @positive @data-driven @excel-driven @excel-datatable
  Scenario: Check seat availability using dynamic Excel DataTable cells
    When I search seat availability from Excel DataTable cells
      | fileName               | sheetName       | cell |
      | seatAvailTestData.xlsx | AlternateRoutes | A2   |
      | dynamicTestData.xlsx   | PositiveData    | C4   |
    Then fare should be displayed for all Excel DataTable seat searches

  @SEAT_12 @negative @data-driven @excel-driven @excel-datatable
  Scenario: Same origin and destination from dynamic Excel DataTable cells is rejected
    When I submit same origin and destination from Excel DataTable cells
      | fileName               | sheetName     | cell |
      | seatAvailTestData.xlsx | InvalidRoutes | A2   |
      | dynamicTestData.xlsx   | NegativeData  | C4   |
    Then same station validation error should appear for all Excel DataTable cells
