Feature: Rooms and Guests Selection on ixigo Hotels

  Background:
    Given user is on ixigo Hotels page

  @positive @guests_tc_01
  Scenario: Increase rooms count to 2
    When user opens rooms and guests popup
    And user increases rooms count to 2
    Then rooms count should be "2"

  @positive @guests_tc_02
  Scenario: Search Pune with 3 adults
    When user enters "Pune" and selects suggestion "Pune"
    And user opens rooms and guests popup
    And user sets adults count to 3
    And user clicks on search button
    Then results page should show 1 rooms and 3 adults

  @positive
  Scenario Outline: Search hotels with multiple rooms and guests
    When user enters "<city>" and selects suggestion "<city>"
    And user opens rooms and guests popup
    And user sets rooms count to <rooms> and adults count to <adults>
    And user clicks on search button
    Then results page should show <rooms> rooms and <adults> adults

    @guests_tc_03
    Examples:
      | city   | rooms | adults |
      | Pune   | 2     | 3      |

    @guests_tc_04
    Examples:
      | city   | rooms | adults |
      | Mumbai | 2     | 4      |

  @negative @guests_tc_05
  Scenario: Rooms count cannot go below minimum 1
    When user opens rooms and guests popup
    And user tries to decrease rooms count
    But rooms count should not become "0"
