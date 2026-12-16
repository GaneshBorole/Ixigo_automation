@TS_BusBooking_05 @REQ_Bus_05 @DataDriven
Feature: Bus Seat Selection, Points, Passenger Details and Ticket Access (Excel & JSON Data Driven)
  As a user booking a bus on Ixigo
  I want to run seat selection, points, passenger details, and ticket tracking via Excel DataTables
  So that Excel file, sheet, and cell references can be switched dynamically from the feature file

  @TC_01 @Positive @Excel
  Scenario: Validate that Select Seats opens the seat layout
    Given the user navigates to the bus results page for booking using Excel
      | fileName            | sheetName  | cellRef |
      | busBookingData.xlsx | BusBooking | A2      |
    When the user opens the seat layout on the first bus
    Then the seat layout should be visible with available seats

  @TC_02 @Positive @Excel
  Scenario: Validate that an available seat can be selected
    Given the user navigates to the bus results page for booking using Excel
      | fileName            | sheetName  | cellRef |
      | busBookingData.xlsx | BusBooking | A3      |
    When the user opens the seat layout and selects an available seat
    Then the selected seat count should update in the drawer

  @TC_03 @Negative @Excel
  Scenario: Validate that a booked or unavailable seat cannot be selected
    Given the user navigates to the bus results page for booking using Excel
      | fileName            | sheetName  | cellRef |
      | busBookingData.xlsx | BusBooking | A4      |
    When the user attempts to select a booked or unavailable seat
    Then the booked seat should remain unselectable without showing Proceed

  @TC_04 @Positive @Excel
  Scenario: Validate that the selected seat is reflected in the booking summary
    Given the user navigates to the bus results page for booking using Excel
      | fileName            | sheetName  | cellRef |
      | busBookingData.xlsx | BusBooking | A5      |
    When the user opens the seat layout and selects an available seat
    Then the selected seat fare and Proceed button should reflect in the booking summary

  @TC_05 @Positive @Excel
  Scenario: Validate that a boarding point can be selected
    Given the user navigates to the bus results page for booking using Excel
      | fileName            | sheetName  | cellRef |
      | busBookingData.xlsx | BusBooking | A6      |
    When the user opens the seat layout and selects an available seat
    And the user selects a boarding point
    Then the boarding point should be selected

  @TC_06 @Positive @Excel
  Scenario: Validate that a dropping point can be selected
    Given the user navigates to the bus results page for booking using Excel
      | fileName            | sheetName  | cellRef |
      | busBookingData.xlsx | BusBooking | A7      |
    When the user opens the seat layout and selects an available seat
    And the user selects a boarding point
    And the user selects a dropping point
    Then the dropping point should be selected and Proceed enabled

  @TC_07 @Positive @Excel @JSON
  Scenario: Validate that the user can continue after entering valid passenger details
    Given the user navigates to the bus results page for booking using Excel
      | fileName            | sheetName  | cellRef |
      | busBookingData.xlsx | BusBooking | A8      |
    When the user proceeds to the passenger details page
    And the user enters passenger details using loaded Excel data and clicks Continue to Pay
    Then the booking flow should proceed past validation checks

  @TC_08 @Negative @Excel @JSON
  Scenario: Validate that invalid or empty passenger details block continuation
    Given the user navigates to the bus results page for booking using Excel
      | fileName            | sheetName  | cellRef |
      | busBookingData.xlsx | BusBooking | A9      |
    When the user proceeds to the passenger details page
    And the user enters passenger details using loaded Excel data and clicks Continue to Pay
    Then the user should remain on the passenger details page per JSON expectations

  @TC_09 @Positive @Excel @JSON
  Scenario: Validate that Trip Details and Fare Details summary are displayed
    Given the user navigates to the bus results page for booking using Excel
      | fileName            | sheetName  | cellRef |
      | busBookingData.xlsx | BusBooking | A10     |
    When the user proceeds to the passenger details page
    Then Trip Details and Fare Details summary should be visible per JSON expectations

  @TC_10 @Positive @Excel @JSON
  Scenario: Validate that Track Ticket access is available
    Given the user loads booking test data from Excel
      | fileName            | sheetName  | cellRef |
      | busBookingData.xlsx | BusBooking | A11     |
    And the user opens the Ixigo bus home page from booking JSON
    When the user accesses Track Ticket
    Then the Track Ticket link should be active on the bus portal
