Feature: Hotel Sorting and Rating Filters on ixigo Hotels

  Background:
    Given user opens hotel results page for Pune

  @positive @sort_tc_01
  Scenario: Sort hotels by Price High to Low
    When user selects sort option High to Low
    Then sorted hotel results should be displayed

  @positive @sort_tc_02
  Scenario: Sort hotels by User Rating Highest First
    When user selects sort option "Highest First"
    Then sorted hotel results should be displayed

  @positive
  Scenario Outline: Filter hotels by user rating
    When user selects filter "<rating>"
    Then sorted hotel results should be displayed

    @sort_tc_03
    Examples:
      | rating        |
      | Excellent: 8+ |

    @sort_tc_04
    Examples:
      | rating        |
      | Very Good: 7+ |

  @negative @sort_tc_05
  Scenario: Search invalid symbols from results page
    When user enters "!!!!!!" in destination box on results page
    And user clicks search button on results page
    But results page should not open for "!!!!!!"
