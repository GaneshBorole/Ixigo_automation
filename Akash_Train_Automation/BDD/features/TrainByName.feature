@TC_TrainByName_06 @REQ_Train_06
Feature: Search train by train name or number
  As a user
  I want to search trains by typing a train name or number
  So that I can check train routes, timings, and running days

  @TC_01 @Functional @Positive
  Scenario: Open Train by Name or Number page from home page
    Given user opens the ixigo Trains home page
    When user clicks the Train by Name or Number card
    Then Train by Name or Number page should open

  @TC_02 @TC_03 @TC_07 @Functional @Positive @DataDriven @ExcelDataDriven
  Scenario: Search trains by number and name from Excel file
    Given user opens Train by Name or Number page for Excel search
    When user searches every train in Excel file "testData/trainByNameData.xlsx" sheet "TrainSearches"
    Then train details page should open for every Excel row

  @TC_04 @TC_08 @Functional @Positive @DataDriven @JsonDataDriven
  Scenario: Check train suggestions for half names and small or capital letters from JSON file
    Given user opens Train by Name or Number page to check suggestions
    When user checks train names from JSON file "testData/trainByNameData.json"
    Then matching train suggestions should appear in the list

  @TC_05 @Functional @Positive
  Scenario: Check train route and station timings
    Given user opens Train by Name or Number page to check route
    When user picks train "12951" from the suggestions list
    Then train route and station timings should be visible

  @TC_06 @Functional @Positive
  Scenario: Check running days of a train
    Given user opens Train by Name or Number page to check running days
    When user opens train "12951" details
    Then running days of the train should be visible

  @TC_09 @Functional @Negative
  Scenario: Do not search when train search box is empty
    Given user opens Train by Name or Number page with empty search box
    When user presses Enter without typing anything
    Then user should stay on the Train by Name or Number page
