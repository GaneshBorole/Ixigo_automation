@hotel_search
Feature: Hotel Search on ixigo

  Background:
    Given user is on ixigo Hotels page

  @positive @functional_tc_01
  Scenario: Search hotels in Pune
    When user searches for Pune
    Then hotel results for Pune should be displayed

  @positive @functional_tc_02
  Scenario: Search hotels by area name
    When user enters "Baner" and selects suggestion "Baner"
    And user clicks on search button
    Then results page should open for "Baner"

  @positive
  Scenario Outline: Search hotels for multiple cities
    When user enters "<city>" and selects suggestion "<city>"
    And user clicks on search button
    Then results page should open for "<city>"

    @functional_tc_03
    Examples:
      | city   |
      | Mumbai |

    @functional_tc_04
    Examples:
      | city   |
      | Jaipur |

  @negative @functional_tc_05
  Scenario: Search with invalid destination
    When user enters invalid destination "Xyzqw12345"
    And user clicks on search button
    But user should see error message or stay on search page
