@TC_TrainSearch_01 @REQ_Train_01
Feature: Search trains using From and To stations
  As a user
  I want to search trains by entering From and To stations
  So that I see train results and wrong station inputs are blocked

  @TC_01 @TC_06 @Functional @Positive @DataDriven @ExcelDataDriven
  Scenario: Search trains using routes from Excel file
    Given user opens the ixigo Trains page
    When user searches trains using Excel file "testData/trainSearchData.xlsx" sheet "ValidRoutes"
    Then train results page should open for every route

  @TC_05 @Functional @Positive
  Scenario: Swap From and To stations using swap button
    Given user is on ixigo Trains page to swap stations
    When user selects From "New Delhi" with code "NDLS" and To "Mumbai" with code "CSTM|CSMT"
    And user clicks the swap button
    Then From and To station names should swap

  @TC_12 @Functional @Negative
  Scenario: Do not allow search when From and To stations are same
    Given user is on ixigo Trains page to check same station search
    When user selects same station "New Delhi" with code "NDLS" for From and To
    And user clicks the Search button
    Then train search should not start
    And user should stay on the ixigo Trains page

  @TC_13 @TC_14 @Functional @Negative @DataDriven @JsonDataDriven
  Scenario: Reject wrong station names and symbols from JSON file
    Given user is on ixigo Trains page to check wrong stations
    When user enters wrong station names from JSON file "testData/invalidStations.json"
    Then Popular Stations list should appear
    And wrong inputs should not match or open results page

  @TC_02 @Functional @UI @Positive
  Scenario: Check that all search boxes and Search button are visible
    Given user is on ixigo Trains page to check the form
    When user looks at the train search form
    Then From box, To box, Date box, and Search button should be visible
