Feature: Ixigo PNR Status Check (TC_PNRStatus_03 / REQ_Train_03)

    Background:
    Given I open the ixigo Trains page
    And I am on the ixigo PNR Status page

  @PNR_01 @positive
  Scenario: PNR Status page opens from the feature tile
    When I open the ixigo Trains page and click the PNR Status feature tile
    Then the PNR Status page should open

  @PNR_02 @positive @json-driven
  Scenario: User can check PNR status with a valid PNR
    When I check PNR status using "validPnr" from JSON
    Then PNR status details should load for "validPnr"

  @PNR_03 @positive @json-driven
  Scenario: Train and journey details are shown for a valid PNR
    When I check PNR status using "validPnr" from JSON
    Then train and journey details should be visible on the PNR page

  @PNR_04 @positive @json-driven
  Scenario: Passenger wise booking status is shown
    When I check PNR status using "validPnr" from JSON
    Then passenger booking status should be visible on the PNR page

  @PNR_05 @positive @json-driven
  Scenario: Copied PNR can be pasted into the PNR field
    When I paste "validPnr" from JSON into the PNR field
    Then the PNR field should contain "validPnr" from JSON

  @PNR_06 @positive @json-driven
  Scenario: Extra spaces before and after PNR are ignored
    When I type "paddedPnr" from JSON into the PNR field
    Then the PNR field should trim spaces and hold "validPnr"

  @PNR_07 @positive @json-driven
  Scenario: Pressing Enter key submits the PNR check
    When I enter "nonExistentPnr" from JSON and press Enter
    Then PNR results URL should open for "nonExistentPnr"

  @PNR_08 @positive @json-driven
  Scenario: User can check another PNR after the first one
    When I check PNR status using "validPnr" from JSON
    And I go back and check "secondValidPnr" from JSON
    Then PNR results URL should open for "secondValidPnr"

  @PNR_09 @negative
  Scenario: Status is not checked when the PNR field is empty
    When I click Check PNR Status with an empty field
    But the PNR validation error "Please enter a valid PNR number" should appear

  @PNR_10 @negative @excel-driven
  Scenario: 9 digit PNR is not accepted
    When I submit invalid PNR row 1 from Excel sheet "InvalidPnr"
    But the PNR validation error "Please enter a valid PNR number" should appear

  @PNR_11 @negative @excel-driven
  Scenario: 11 digit PNR is not accepted
    When I type invalid input row 2 from Excel sheet "InvalidPnr" into the PNR field
    But the PNR field should allow only 10 digits

  @PNR_12 @PNR_13 @negative @data-driven @excel-driven
  Scenario Outline: Letters and special characters are rejected in the PNR field
    When I type invalid input row <row> from Excel sheet "InvalidPnr" into the PNR field
    But the PNR field should stay empty

    Examples:
      | row |
      | 3   |
      | 4   |

  @PNR_14 @negative @json-driven
  Scenario: Non-existent 10 digit PNR shows proper message
    When I check PNR status using "nonExistentPnr" from JSON
    But the PNR not found message should be displayed

  @PNR_15 @negative @excel-driven
  Scenario: Script and SQL text in the PNR field is not executed
    When I test script and SQL payloads from Excel sheet "InvalidPnr"
    But no script alert should trigger and only digits remain

  @PNR_16 @positive @data-driven @excel-driven @excel-datatable
  Scenario: Check PNR status using dynamic Excel DataTable cells
    When I check PNR status from Excel DataTable cells
      | fileName               | sheetName    | cell |
      | pnrStatusTestData.xlsx | ValidPnr     | A2   |
      | dynamicTestData.xlsx   | PositiveData | A4   |
    Then PNR status details should load for all Excel DataTable cells

  @PNR_17 @negative @data-driven @excel-driven @excel-datatable
  Scenario: Invalid PNR inputs from dynamic Excel DataTable cells are rejected
    When I validate invalid PNR inputs from Excel DataTable cells
      | fileName               | sheetName    | cell |
      | pnrStatusTestData.xlsx | InvalidPnr   | A2   |
      | dynamicTestData.xlsx   | NegativeData | A4   |
    Then all Excel DataTable invalid PNR checks should pass