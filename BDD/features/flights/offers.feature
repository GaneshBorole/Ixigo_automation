Feature: Offers Listing, Category Tabs and Cross Navigation

  @positive @offers
  Scenario: Offers page loads with expected title and Home breadcrumb navigation
    Given the user is on the ixigo Offers page
    Then the Offers page title should match the expected title from Excel test data
    When the user clicks the Home breadcrumb on the Offers page
    Then the browser should return to the ixigo home page

  @positive @offers @data-driven @excel
  Scenario: User can switch offer category tabs from Excel test data
    Given the user is on the ixigo Offers page
    Then clicking each offer category tab from Excel sheet "CategoryTabs" should update the URL

  @positive @offers @parameterized
  Scenario: Offers page displays filters and navigates via Flight Booking footer link
    Given the user is on the ixigo Offers page
    Then the following Offers filters from the data table should be visible:
      | filterName    |
      | Domestic      |
      | International |
      | HDFC Bank     |
    When the user clicks the Flight Booking footer link on the Offers page
    Then the browser should navigate to the ixigo Flights page

  @negative @offers @parameterized
  Scenario: Invalid offer URLs redirect safely without crashing
    When the user opens invalid offer slugs from the data table:
      | invalidSlug       |
      | invalid-offer-xyz |
      | fake-deal-999     |
      | nonexistent-promo |
    But each invalid offer URL should redirect safely to Offers with rendered content
