@TC_TrainDate_02 @REQ_Train_02
Feature: Pick train journey date and check Tomorrow options
  As a user
  I want to pick a travel date using Tomorrow buttons or the calendar
  So that I can search trains for my chosen date

  @TC_01 @Functional @Positive @DataDriven @ExcelDataDriven
  Scenario: Check default travel date matches Excel file
    Given user opens ixigo Trains page to check default date
    When user reads the default date in the date box
    Then default date should match "TC_01" in Excel file "testData/trainDateData.xlsx" sheet "DateOffsets"

  @TC_02 @Functional @Positive @DataDriven @ExcelDataDriven
  Scenario: Check Tomorrow button sets tomorrow date from Excel file
    Given user opens ixigo Trains page to check Tomorrow button
    When user clicks the Tomorrow button
    Then selected date should match "TC_02" in Excel file "testData/trainDateData.xlsx" sheet "DateOffsets"

  @TC_03 @Functional @Positive @DataDriven @ExcelDataDriven
  Scenario: Check Day After button sets day after tomorrow date from Excel file
    Given user opens ixigo Trains page to check Day After button
    When user clicks the Day After button
    Then date for Day After should match "TC_03" in Excel file "testData/trainDateData.xlsx" sheet "DateOffsets"

  @TC_04 @Functional @Positive @DataDriven @ExcelDataDriven
  Scenario: Pick a future date from the calendar using Excel file
    Given user opens ixigo Trains page to pick a calendar date
    When user picks a date for "TC_04" from Excel file "testData/trainDateData.xlsx" sheet "DateOffsets"
    Then chosen date should appear in the date box

  @TC_05 @Functional @Positive @DataDriven @JsonDataDriven
  Scenario: Check selected date appears in train results page using JSON file
    Given user opens ixigo Trains page to search with a date
    When user picks a date and searches trains from JSON file "testData/trainDateData.json"
    Then results page link should show the chosen date

  @TC_06 @Functional @UI @Positive
  Scenario: Calendar opens when user clicks the date box
    Given user opens ixigo Trains page to open calendar
    When user clicks the date box
    Then the train date calendar should open

  @TC_07 @Functional @Positive @DataDriven @ExcelDataDriven
  Scenario: Pick today date from the calendar using Excel file
    Given user opens ixigo Trains page to pick today date
    When user changes from Day After to today date for "TC_07" in Excel file "testData/trainDateData.xlsx" sheet "DateOffsets"
    Then today date should appear in the date box

  @TC_08 @Functional @Positive @DataDriven @JsonDataDriven
  Scenario: Change date from quick button to calendar date using JSON file
    Given user opens ixigo Trains page to change quick date to calendar date
    When user clicks a quick button and then picks a calendar date from JSON file "testData/trainDateData.json"
    Then date box should update to the new calendar date

  @TC_09 @Functional @UI @Positive @DataDriven @JsonDataDriven
  Scenario: Check Tomorrow button shows Tatkal Open text from JSON file
    Given user opens ixigo Trains page to check Tatkal text
    When user looks at the Tomorrow button
    Then Tomorrow button should show text from JSON file "testData/trainDateData.json"

  @TC_10 @Functional @Positive @DataDriven @ExcelDataDriven @CellDataTable
  Scenario: Check departure dates dynamically using Excel file, sheet, and cell DataTable
    Given user opens ixigo Trains page to check dynamic Excel cells
    When user picks departure dates from Excel DataTable:
      | file                               | sheet        | cell |
      | testData/trainDateData.xlsx        | DateCellRefs | A2   |
      | testData/trainDateData.xlsx        | DateCellRefs | A4   |
      | testData/trainDateDynamicData.xlsx | DateSettings | A2   |
      | testData/trainDateDynamicData.xlsx | DateSettings | A4   |
    Then every selected date should match its Excel cell value

  @TC_11 @Functional @Positive @DataDriven @ExcelDataDriven @CellDataTable
  Scenario: Search trains using station cells from second Excel file DataTable
    Given user opens ixigo Trains page to search with dynamic station cells
    When user searches trains using station cells from Excel DataTable:
      | file                               | sheet         | cell |
      | testData/trainDateDynamicData.xlsx | RouteStations | A2   |
      | testData/trainDateDynamicData.xlsx | RouteStations | A4   |
    Then train results page should open for the dynamic route
