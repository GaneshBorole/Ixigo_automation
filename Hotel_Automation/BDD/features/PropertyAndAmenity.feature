Feature: Property Search and Meal or Payment Filters on ixigo Hotels

  @positive @prop_tc_01
  Scenario: Search for Red Fox hotel
    Given user is on ixigo Hotels page
    When user searches for Red Fox hotel
    Then hotel results or details page should open

  @positive @prop_tc_02
  Scenario: Filter Pune hotels by Couple Friendly
    Given user opens hotel results page for Pune
    When user selects filter "Couple Friendly"
    Then filtered hotel results should be displayed

  @positive
  Scenario Outline: Filter Pune hotels by meal and payment option
    Given user opens hotel results page for Pune
    When user selects filter "<option>"
    Then filtered hotel results should be displayed

    @prop_tc_03
    Examples:
      | option         |
      | Free Breakfast |

    @prop_tc_04
    Examples:
      | option       |
      | Pay At Hotel |

  @negative @prop_tc_05
  Scenario: Search with invalid numeric hotel name
    Given user is on ixigo Hotels page
    When user enters invalid destination "12345"
    And user clicks on search button
    But hotel results page should not open for "12345"
