
class BaseClass {

   /**
    *
    * @param {import ('@playwright/test').Page} page 
    * @param {import ('@playwright/test').Expect} expect 
    * 
    */


    constructor(page,expect) {
        this.page = page;
        this.expect = expect;

    }

    async launchBrowserAndGotoURL(url) {
        await this.page.goto(url, { waitUntil: 'domcontentloaded' });
    }
    async closeBrowser() {
        console.log("Closing browser in BaseClass closeBrowser()...");
        await this.page.close();
    }

    async scrollToElement(element) {
        await element.scrollIntoViewIfNeeded();
    }

}

module.exports = { BaseClass };