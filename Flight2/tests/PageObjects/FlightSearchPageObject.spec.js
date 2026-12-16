const { BaseClass } = require('../BaseLibrary/BaseClass.spec.js');

class FlightSearchPageObject extends BaseClass {

    /**
     *
     * @param {import ('@playwright/test').Page} page
     * @param {import ('@playwright/test').Expect} expect
     *
     */
    constructor(page, expect) {
        super(page, expect);

        this.popupIframe = this.page.locator("xpath=//iframe[@id='wiz-iframe-intent']");
        this.popupCloseButton = this.page.frameLocator('#wiz-iframe-intent').locator("xpath=//button[@id='closeButton']");
        this.loginButton = this.page.locator("xpath=(//button[contains(.,'Log in')])[1]");

        this.oneWayTab = this.page.locator("xpath=//button[@role='tab' and text()='One Way']");
        this.roundTripTab = this.page.locator("xpath=//button[@role='tab' and text()='Round Trip']");

        this.originDisplay = this.page.locator("xpath=//p[@data-testid='originId']");
        this.originInput = this.page.locator("xpath=//label[text()='From']/following-sibling::input");
        this.destinationDisplay = this.page.locator("xpath=//p[@data-testid='destinationId']");
        this.destinationInput = this.page.locator("xpath=//label[text()='To']/following-sibling::input");
        this.swapCitiesButton = this.page.locator("xpath=//div[@data-testid='swapValue']");
        this.popularAirportsHeading = this.page.locator("h6:text-is('Popular Airports'):visible");

        this.departureDateDisplay = this.page.locator("xpath=//p[@data-testid='departureDate']");
        this.returnDateDisplay = this.page.locator("xpath=//p[@data-testid='returnDate']");
        this.returnDateTrigger = this.page.locator("xpath=//p[@data-testid='returnDate']//span[text()='Return']");
        this.calendarContainer = this.page.locator("xpath=//div[contains(concat(' ', normalize-space(@class), ' '), ' react-calendar ')]");
        this.calendarPrevMonthButton = this.page.locator("xpath=//button[contains(@class,'react-calendar__navigation__prev-button')]");
        this.calendarNextMonthButton = this.page.locator("xpath=//button[contains(@class,'react-calendar__navigation__next-button')]");
        this.disabledCalendarDates = this.page.locator(".react-calendar button.react-calendar__tile[disabled]");

        this.travellersDisplay = this.page.locator("xpath=//p[@data-testid='pax']");
        this.adultsOptionButtons = this.page.locator("div.flex.flex-col:has(> div > p:text-is('Adults')) button");
        this.paxDoneButton = this.page.locator("xpath=//button[text()='Done']");

        this.searchButton = this.page.locator("xpath=//button[text()='Search']");
        this.sameCityErrorMessage = this.page.locator("div:text-is('Departure and arrival airports cannot be the same'):visible").first();

        this.resultPricing = this.page.locator("xpath=(//*[@data-testid='pricing'])[1]");
        this.resultBookButton = this.page.locator("xpath=(//button[contains(.,'Book')])[1]");
        this.resultTiming = this.page.getByText(/^\d{2}:\d{2}$/).first();
    }
}

module.exports = { FlightSearchPageObject };
