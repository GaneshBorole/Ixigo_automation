@TC_SeatAvail_05 @REQ_Train_05
Feature: Check train seat availability and ticket price
  As a user
  I want to check free seats and ticket price for different train classes
  So that I know seat details before booking

  @TC_01 @Functional @Positive
  Scenario: Open Seat Availability page from home page
    Given user is on ixigo Trains page to open Seat Availability
    When user clicks the Seat Availability card
    Then Seat Availability page should open

  @TC_02 @TC_03 @TC_04 @TC_05 @Functional @Positive @DataDriven @ExcelDataDriven
  Scenario: Check seats for Sleeper, 3A, Chair Car, and 2A using Excel file
    Given user is on Seat Availability page to check train classes
    When user checks seats for all classes in Excel file "testData/seatAvailabilityData.xlsx" sheet "ClassChecks"
    Then seat details should appear for all classes from Excel

  @TC_06 @TC_07 @Functional @Positive @DataDriven @JsonDataDriven
  Scenario: Check ticket price and seat status format using JSON file
    Given user is on Seat Availability page to check price and status
    When user searches seats using route from JSON file "testData/seatAvailabilityData.json"
    Then ticket price in rupees should appear with seat status
    And seat status should appear in the right format

  @TC_08 @Functional @Positive @DataDriven @JsonDataDriven
  Scenario: Update seat list when train class is changed using JSON file
    Given user is on Seat Availability page to change train class
    When user changes train class from JSON file "testData/seatAvailabilityData.json"
    Then new class and updated seat details should appear

  @TC_09 @Functional @Positive @DataDriven @JsonDataDriven
  Scenario: Swap From and To stations on Seat Availability page using JSON file
    Given user is on Seat Availability page to swap stations
    When user types stations from JSON file "testData/seatAvailabilityData.json" and clicks swap
    Then From and To values on Seat Availability page should swap
