Feature: Ixigo Trains Departure Date Selection (TC_TrainDate_02 / REQ_Train_02)

  Background:
    Given I open the ixigo Trains page

  @TC_01 @positive
  Scenario: Default departure date is already filled when the page loads
    Then I should see a valid upcoming departure date selected by default

  @TC_02 @TC_03 @positive @data-driven @parameterized
  Scenario Outline: Quick date buttons update the departure date
    When I click the "<option>" button
    Then the departure date should update to <days> days from today

    Examples:
      | option    | days |
      | Tomorrow  | 1    |
      | Day After | 2    |

  @TC_04 @positive @json-driven
  Scenario: User can pick a departure date from the calendar
    When I pick the "pickDateDays" date from JSON in the calendar
    Then the calendar should close
    And the departure date should match the "pickDateDays" offset from JSON

  @TC_05 @positive @excel-driven
  Scenario: Selected date carries over to the train search results
    When I search for trains using row 1 from Excel sheet "SearchData"
    Then the search results should match row 1 from Excel sheet "SearchData"

  @TC_06 @positive
  Scenario: Calendar opens when clicking the departure date field
    Given the calendar is closed
    When I click on the departure date field
    Then the calendar should open

  @TC_07 @positive @json-driven
  Scenario: Today's date can still be selected
    When I click the "Tomorrow" button
    And I pick the "todayDays" date from JSON in the calendar
    Then the departure date should match the "todayDays" offset from JSON

  @TC_08 @positive @json-driven
  Scenario: User can switch from a quick option to a calendar date
    When I click the "Tomorrow" button
    Then the departure date should update to 1 days from today
    When I pick the "switchDateDays" date from JSON in the calendar
    Then the departure date should match the "switchDateDays" offset from JSON

  @TC_09 @TC_11 @positive @data-driven @parameterized @json-driven
  Scenario Outline: Tatkal Open badge appears on quick date options
    Then the "<option>" button should show the tatkal badge from JSON

    Examples:
      | option    |
      | Tomorrow  |
      | Day After |

  @TC_10 @positive @json-driven
  Scenario: Quick options still work properly after picking a far date
    When I pick the "farDateDays" date from JSON in the calendar
    Then the departure date should match the "farDateDays" offset from JSON
    When I click the "Tomorrow" button
    Then the departure date should update to 1 days from today
    When I click the "Day After" button
    Then the departure date should update to 2 days from today

  @TC_12 @negative
  Scenario: User cannot select a past date
    When I click on the departure date field
    And the calendar should open
    But past dates should be disabled so I cannot select them

  @TC_13 @negative
  Scenario: User cannot select a date beyond the advance booking limit
    When I go to the last available booking month in the calendar
    And I should see the booking limit message
    But dates after the advance booking limit should be disabled

  @TC_14 @negative @excel-driven
  Scenario: User cannot type an invalid date into the departure date field
    When I try typing the invalid date from row 1 of Excel sheet "InvalidDates"
    And the field should not have any text input box
    But the departure date should stay unchanged

  @TC_15 @negative @json-driven
  Scenario: Rapidly clicking date options does not break the page
    When I click Tomorrow and Day After back and forth using "rapidClickCount" from JSON
    And the departure date should update to 1 days from today
    But the page should have no errors and the calendar should still open

  @TC_16 @positive @data-driven @excel-driven @excel-datatable
  Scenario: Search trains using dynamic Excel DataTable cells
    When I search for trains using Excel DataTable cells
      | fileName           | sheetName    | cell |
      | trainTestData.xlsx | DynamicDates | A2   |
      | trainTestData.xlsx | SearchData   | A4   |
    Then all Excel DataTable train search results should match

  @TC_17 @negative @data-driven @excel-driven @excel-datatable
  Scenario: Invalid dates from dynamic Excel DataTable cells do not change departure date
    When I try typing invalid dates from Excel DataTable cells
      | fileName             | sheetName    | cell |
      | trainTestData.xlsx   | InvalidDates | A2   |
      | dynamicTestData.xlsx | NegativeData | E4   |
    Then departure date should stay unchanged for all Excel DataTable invalid dates