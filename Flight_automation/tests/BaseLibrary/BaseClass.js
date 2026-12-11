export class BaseClass {
    /**
     * @param {import('@playwright/test').Page} page
     * @param {import('@playwright/test').expect} expect
     */
    constructor(page, expect) {
        this.page = page;
        this.expect = expect;
    }

    async launchbrowserandgotourl(url) {
        try {
            await this.page.goto(url, {
                waitUntil: 'domcontentloaded',
                timeout: 60000
            });
        } catch (err) {
            await this.page.waitForTimeout(1000);
            await this.page.goto(url, {
                waitUntil: 'domcontentloaded',
                timeout: 60000
            });
        }
        await this.page.waitForFunction(
            () => document.body && document.body.innerText.trim().length > 0,
            { timeout: 15000 }
        ).catch(() => {});
    }

    async closebrowser() {
        await this.page.close();
    }
}
