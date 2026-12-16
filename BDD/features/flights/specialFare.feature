Feature: Special Fare Discounts and Eligibility on Flights Page

  @positive @special-fare @data-driven @excel
  Scenario: User can select each special fare option from Excel test data
    Given the user opens the ixigo Flights search page
    Then the user can select and verify all special fares from Excel sheet "FareOptions"

  @positive @special-fare
  Scenario: User can deselect an active special fare and revert to Regular fare
    Given the user opens the ixigo Flights search page
    When the user selects and deselects the initial special fare from JSON test data
    Then the initial special fare should no longer be selected

  @positive @special-fare
  Scenario: Selecting another special fare automatically deselects the previous one
    Given the user opens the ixigo Flights search page
    When the user switches from the initial special fare to the next special fare from Excel test data
    Then only the next special fare should remain selected

  @positive @special-fare @parameterized
  Scenario: Selecting Cabin Class updates the Travellers & Class summary
    Given the user opens the ixigo Flights search page
    Then selecting each Cabin Class from the data table should update the summary:
      | cabinClass      | expectedSummary               |
      | Premium Economy | 1 Traveller, Premium Economy  |
      | Business        | 1 Traveller, Business         |
      | Economy         | 1 Traveller, Economy          |

  @negative @special-fare @parameterized
  Scenario: Child passenger selection disables all special fare options
    Given the user opens the ixigo Flights search page
    When the user selects child passengers from JSON test data
    But the following special fares from the data table should be disabled and unselectable:
      | fareName         |
      | Student          |
      | Senior Citizen   |
      | Armed Forces     |
      | Doctors & Nurses |

  @negative @special-fare @parameterized
  Scenario: Infants count cannot exceed Adults count in Travellers & Class
    Given the user opens the ixigo Flights search page
    When the user opens the Travellers & Class selector with default 1 Adult
    But the following Infants options from the data table should be disabled:
      | infantCount |
      | 2           |
      | 3           |
