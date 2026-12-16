Feature: Group Booking Access and Navigation from Flights Page

  @positive @Functionaltc_01
  Scenario: Group Booking link is visible on the Flights page
    Given the user is on the ixigo Flights page
    Then the Group Booking link should match the source parameter from JSON test data

  @positive @Functionaltc_02
  Scenario: Clicking Group Booking opens the Group Booking page
    Given the user is on the ixigo Flights page
    When the user clicks on the Group Booking link
    Then the user should be navigated to the Group Booking URL

  @positive @Functionaltc_03
  Scenario: Group Booking page displays the expected title
    Given the user is on the ixigo Flights page
    When the user clicks on the Group Booking link
    Then the Group Booking page title should match the expected title from Excel test data

  @positive @Functionaltc_04
  Scenario: Group Booking page loads without broken images, overflow, or page errors
    Given the user is on the ixigo Flights page
    When the user monitors page errors and clicks on the Group Booking link
    Then the Group Booking page should have no broken images, no horizontal overflow, and no page errors

  @positive @Functionaltc_05
  Scenario: Browser Back button returns to the Flights page
    Given the user is on the ixigo Flights page
    When the user clicks on the Group Booking link
    And the user navigates back in the browser
    Then the user should return to the Flights page with the Search button visible

  @positive @Functionaltc_06
  Scenario: Clicking the ixigo logo redirects to the home page
    Given the user opens the Group Booking page directly
    When the user clicks on the ixigo logo
    Then the user should be redirected to the ixigo home page

  @positive @Functionaltc_07
  Scenario: Ctrl + Click opens Group Booking in a new tab
    Given the user is on the ixigo Flights page
    When the user Ctrl + Clicks on the Group Booking link
    Then the Group Booking page should open in a new tab while Flights stays open in the original tab

  @positive @Functionaltc_08
  Scenario: Group Booking page renders cleanly on mobile viewport
    Given the user opens the ixigo Flights page using mobile viewport from JSON test data
    When the user taps on the Group Booking link in mobile view
    Then the user should be navigated to the Group Booking URL
    And the Group Booking page should have no broken images or horizontal overflow

  @negative @Functionaltc_09
  Scenario: Group Booking link recovers after going offline and back online
    Given the user is on the ixigo Flights page
    And the Group Booking link is visible
    When the user goes offline and attempts to open Group Booking
    But the navigation should fail while offline
    And when the user goes back online, reloads the Flights page, and clicks on the Group Booking link, the user should be navigated to the Group Booking URL

  @positive @Functionaltc_10 @data-driven @excel
  Scenario: Group Booking page handles all source parameters from Excel test data
    When the user validates all source parameters from Excel sheet "SourceParams"

  @positive @Functionaltc_11 @data-driven @json
  Scenario: Group Booking page handles all source parameters from JSON test data
    When the user validates all source parameters from JSON test data

  @positive @parameterized @Functionaltc_12
  Scenario: Group Booking page displays expected title for parameterized source values
    Then opening Group Booking for each source in the data table should show title "Best Group Flight Ticket Booking, Deals & Discounts Online | ixigo":
      | caseType | source          |
      | search   | app_search_form |
      | header   | header_nav      |

  @positive @mobile @parameterized @Functionaltc_13
  Scenario: Group Booking page renders without overflow across parameterized mobile viewports
    Then the Group Booking page should load cleanly for all mobile viewports in the data table:
      | deviceName   | width | height |
      | iPhone Mini  | 375   | 812    |
      | iPhone 12    | 390   | 844    |

  @negative @parameterized @Functionaltc_14
  Scenario: Invalid source parameters from data table do not crash the Group Booking page
    When the user opens Group Booking with invalid source parameters from the data table:
      | caseType | invalidSource      |
      | invalid  | invalid_source_123 |
      | special  | @@@###             |
      | numeric  | 999999             |
    But every invalid source entry should still load rendered content without server errors
