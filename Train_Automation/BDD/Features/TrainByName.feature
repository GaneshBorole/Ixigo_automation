Feature: Ixigo Train Search by Name or Number (TC_TrainByName_06 / REQ_Train_06)

  Background:
    Given I am on the ixigo Train by Name and Number page

  @NAME_01 @positive
  Scenario: Train by Name and Number page opens from the feature tile
    When I open the ixigo Trains page and click the Train by Name and Number feature tile
    Then the Train by Name and Number search page should open

  @NAME_02 @NAME_03 @NAME_07 @positive @data-driven @parameterized @excel-driven
  Scenario Outline: User can search a train by number or name
    When I search and open train row <row> from Excel sheet "ValidTrains"
    Then the train route page should load matching row <row> from Excel sheet "ValidTrains"

    Examples:
      | row |
      | 1   |
      | 2   |
      | 3   |

  @NAME_04 @positive @json-driven
  Scenario: Suggestions appear for a partial train name
    When I type train query "partialTrainName" from JSON on Train by Name and Number page
    Then train suggestions matching "partialTrainName" from JSON should appear

  @NAME_05 @positive @json-driven
  Scenario: Train route and station timings are shown
    When I search and open train using "validTrainNumber" from JSON
    Then the train route schedule and station timings should be visible

  @NAME_06 @positive @json-driven
  Scenario: Running days of the train are shown
    When I search and open train using "validTrainNumber" from JSON
    Then the train running days should be visible

  @NAME_08 @positive @json-driven
  Scenario: Train name search is not case sensitive
    When I compare train suggestions for "lowercaseName" and "uppercaseName" from JSON
    Then both case searches should return matching train suggestions

  @NAME_09 @negative
  Scenario: Search is not done when the train search field is empty
    When I press Enter with an empty Train by Name and Number field
    Then the page should remain on the Train by Name and Number search page

  @NAME_10 @negative @data-driven @excel-driven
  Scenario Outline: Invalid train name or special characters are not accepted
    When I enter invalid train query row <row> from Excel sheet "InvalidTrains" and press Enter
    Then no matching suggestions should appear for row <row> of "InvalidTrains" and the page stays on Train by Name and Number

    Examples:
      | row |
      | 1   |
      | 2   |

  @NAME_11 @positive @data-driven @excel-driven @excel-datatable
  Scenario: Search trains using dynamic Excel DataTable cells
    When I search trains by name or number from Excel DataTable cells
      | fileName                 | sheetName       | cell |
      | trainByNameTestData.xlsx | AlternateTrains | A2   |
      | trainByNameTestData.xlsx | ValidTrains     | A4   |
    Then all Excel DataTable train routes should load properly

  @NAME_12 @negative @data-driven @excel-driven @excel-datatable
  Scenario: Invalid train queries from dynamic Excel DataTable cells are rejected
    When I enter invalid train queries from Excel DataTable cells
      | fileName                 | sheetName     | cell |
      | trainByNameTestData.xlsx | InvalidTrains | A2   |
      | dynamicTestData.xlsx     | NegativeData  | D4   |
    Then no matching suggestions should appear for any Excel DataTable invalid query
