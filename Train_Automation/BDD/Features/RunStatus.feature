Feature: Ixigo Live Train Running Status (TC_RunStatus_04 / REQ_Train_04)

   Background:
    Given I open the ixigo Trains page
    And I am on the ixigo Running Status page

  @RUN_01 @positive
  Scenario: Running Status page opens from the feature tile
    When I open the ixigo Trains page and click the Running Status feature tile
    Then the Running Status page should open

  @RUN_02 @positive @json-driven
  Scenario: User can check live status with a valid train number
    When I search and open live status using "validTrainNumber" from JSON
    Then the live running status page should load for "validTrainNumber"

  @RUN_03 @positive @json-driven
  Scenario: User can check live status by train name
    When I search and open live status using "validTrainName" from JSON
    Then a valid 5 digit train running status page should load

  @RUN_04 @positive @json-driven
  Scenario: Current station, delay and last updated time are shown
    When I search and open live status using "validTrainNumber" from JSON
    Then delay banner and last updated time should be visible

  @RUN_05 @RUN_06 @positive @data-driven @parameterized @json-driven
  Scenario Outline: Running status can switch between start dates
    When I search and open live status using "validTrainNumber" from JSON
    And I select the "<startDate>" start date pill
    Then the "<startDate>" start date pill should be selected

    Examples:
      | startDate |
      | Today     |
      | Yesterday |

  @RUN_07 @positive @json-driven
  Scenario: All stations of the route are listed with timings
    When I search and open live status using "validTrainNumber" from JSON
    Then all route stations with timings should be listed

  @RUN_08 @positive @json-driven
  Scenario: Status refresh control responds cleanly
    When I search and open live status using "validTrainNumber" from JSON
    And I click the Refresh status button
    Then the refresh action should work without page errors

  @RUN_09 @negative
  Scenario: Status is not checked when the train field is empty
    When I click Check Live Status with an empty train field
    But the page should remain on the Running Status search page

  @RUN_10 @RUN_12 @RUN_13 @negative @data-driven @excel-driven
  Scenario Outline: Invalid train inputs are not accepted
    When I enter invalid train row <row> from Excel sheet "InvalidTrain" and click Check Live Status
    But the page should remain on the Running Status search page

    Examples:
      | row |
      | 1   |
      | 2   |
      | 3   |

  @RUN_11 @negative @json-driven
  Scenario: Non-existent train number is rejected
    When I check non-existent train "nonExistentTrainNumber" from JSON
    But it should redirect back to the Running Status search page

  @RUN_14 @negative @json-driven
  Scenario: Non-running day is omitted for a non-daily train
    When I search and open live status using "nonDailyTrainNumber" from JSON
    But the status should load with only valid running days shown

  @RUN_15 @negative @json-driven
  Scenario: Far future start date does not show running status
    When I search and open live status using "validTrainNumber" from JSON
    But no far future start date option should be available

  @RUN_16 @positive @data-driven @excel-driven @excel-datatable
  Scenario: Check live running status using dynamic Excel DataTable cells
    When I check live status from Excel DataTable cells
      | fileName               | sheetName    | cell |
      | runStatusTestData.xlsx | ValidTrain   | A2   |
      | dynamicTestData.xlsx   | PositiveData | B4   |
    Then live running status should load for all Excel DataTable cells

  @RUN_17 @negative @data-driven @excel-driven @excel-datatable
  Scenario: Invalid train inputs from dynamic Excel DataTable cells are rejected
    When I validate invalid train inputs from Excel DataTable cells
      | fileName               | sheetName    | cell |
      | runStatusTestData.xlsx | InvalidTrain | A2   |
      | runStatusTestData.xlsx | InvalidTrain | A4   |
      | dynamicTestData.xlsx   | NegativeData | B2   |
    Then all Excel DataTable invalid train checks should remain on search page