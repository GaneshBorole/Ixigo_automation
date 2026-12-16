@TC_PNRStatus_03 @REQ_Train_03
Feature: Check train PNR status
  As a user
  I want to enter my 10-digit PNR number
  So that I can check my train and seat details

  @TC_01 @Functional @Positive
  Scenario: Open PNR Status page from home page
    Given user is on ixigo Trains page to open PNR Status
    When user clicks the PNR Status button
    Then PNR Status page should open

  @TC_02 @Functional @Positive @DataDriven @ExcelDataDriven @RequiresRealPNR
  Scenario: Check PNR status with a real PNR from Excel file
    Given user opens the PNR Status page to check valid PNR
    When user enters PNR for "TC_02" from Excel file "testData/pnrStatusData.xlsx" sheet "ValidPNRs"
    Then PNR details page should open with no PNR Not Found error

  @TC_03 @Functional @Positive @DataDriven @ExcelDataDriven @RequiresRealPNR
  Scenario: See train details for a real PNR from Excel file
    Given user opens the PNR Status page to see train details
    When user searches PNR for "TC_03" from Excel file "testData/pnrStatusData.xlsx" sheet "ValidPNRs"
    Then train number and travel details should be visible

  @TC_04 @Functional @Positive @DataDriven @ExcelDataDriven @RequiresRealPNR
  Scenario: See passenger seat status for a real PNR from Excel file
    Given user opens the PNR Status page to see passenger seats
    When user checks PNR for "TC_04" from Excel file "testData/pnrStatusData.xlsx" sheet "ValidPNRs"
    Then passenger seat status should be visible

  @TC_05 @Functional @Positive @DataDriven @JsonDataDriven
  Scenario: Paste a PNR number into the PNR box using JSON file
    Given user opens the PNR Status page to paste a PNR
    When user pastes PNR from JSON file "testData/pnrStatusData.json"
    Then PNR box should show the pasted PNR

  @TC_06 @Functional @Positive @DataDriven @JsonDataDriven
  Scenario: Remove extra spaces from PNR number using JSON file
    Given user opens the PNR Status page to remove extra spaces
    When user types PNR with extra spaces from JSON file "testData/pnrStatusData.json"
    Then extra spaces should be removed from PNR box

  @TC_07 @Functional @Positive @DataDriven @JsonDataDriven
  Scenario: Check PNR status using Enter key from JSON file
    Given user opens the PNR Status page to press Enter key
    When user types PNR from JSON file "testData/pnrStatusData.json" and presses Enter
    Then PNR result page should open

  @TC_08 @Functional @Positive @DataDriven @JsonDataDriven
  Scenario: Check two PNRs one by one using JSON file
    Given user opens the PNR Status page to check two PNRs
    When user checks first PNR and then second PNR from JSON file "testData/pnrStatusData.json"
    Then second PNR result page should open

  @TC_09 @Functional @Negative @DataDriven @JsonDataDriven
  Scenario: Show error when PNR box is empty using JSON file
    Given user opens the PNR Status page with empty PNR box
    When user clicks Check PNR Status with no PNR
    Then error message from JSON file "testData/pnrStatusData.json" should appear and stay on page
