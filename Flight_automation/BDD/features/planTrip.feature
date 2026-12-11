Feature: Trip Planner Access, Filters and Validation

  @positive @plan-trip
  Scenario: Plan page loads with expected title and primary action buttons
    Given the user is on the ixigo Plan page
    Then the Plan page title should match the expected title from Excel test data
    And the Create trip with AI and Clear All controls should be visible

  @positive @plan-trip @data-driven @excel
  Scenario: User can apply destination filters from Excel test data and reset with Clear All
    Given the user is on the ixigo Plan page
    Then applying each filter from Excel sheet "Filters" should display destination cards
    And clicking Clear All should keep destination cards visible

  @positive @plan-trip @navigation
  Scenario: Clicking a destination card opens the destination detail plan page
    Given the user is on the ixigo Plan page
    When the user clicks the first destination card on the Plan page
    Then the user should be navigated to the destination plan URL

  @negative @plan-trip @parameterized
  Scenario: Invalid text in the From field does not crash the Plan page
    Given the user is on the ixigo Plan page
    When the user enters invalid origin values in the From field from the data table:
      | invalidOrigin |
      | @@##123xyz    |
      | 999999        |
      | !!!@@@        |
    But the Plan page should stay open and responsive

  @negative @plan-trip @parameterized
  Scenario: Invalid Plan destination URLs redirect safely without crashing
    When the user opens invalid Plan destination slugs from the data table:
      | invalidSlug       |
      | invalid-city-xyz  |
      | unknown-place-999 |
    But each invalid Plan URL should load rendered content without server errors
