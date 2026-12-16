Feature: Hotel Results Filtering on ixigo Hotels

  Background:
    Given user opens hotel results page for Pune

  @positive @filter_tc_01
  Scenario: Apply Best Price Guarantee filter
    When user clicks Best Price Guarantee toggle
    Then Best Price Guarantee filter should be active in URL

  @positive @filter_tc_02
  Scenario: Apply Free Cancellation filter
    When user selects filter "Free Cancellation"
    Then filtered hotel results should be displayed

  @positive
  Scenario Outline: Filter hotels by star rating
    When user selects filter "<rating>"
    Then filtered hotel results should be displayed

    @filter_tc_03
    Examples:
      | rating |
      | 5 Star |

    @filter_tc_04
    Examples:
      | rating |
      | 4 Star |

  @negative @filter_tc_05
  Scenario: Turn off Best Price Guarantee filter
    When user clicks Best Price Guarantee toggle
    And user clicks Best Price Guarantee toggle again
    But Best Price Guarantee filter should not be active in URL
