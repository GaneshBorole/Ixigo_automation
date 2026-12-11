import { GroupBookingPageObject } from "../PageObject/GroupBookingPageObject.js";

export class GroupBookingPageAction extends GroupBookingPageObject {
    /**
     * @param {import('@playwright/test').Page} page
     * @param {import('@playwright/test').expect} expect
     */
    constructor(page, expect) {
        super(page, expect);
    }

    async dismissPopupIfPresent() {
        try {
            if (await this.closeAdPopupBtn.isVisible({ timeout: 2000 })) {
                await this.closeAdPopupBtn.click({ force: true });
                await this.page.waitForTimeout(300);
            }
        } catch (e) {
            // No popup appeared
        }
        await this.page.keyboard.press('Escape');
    }

    async openFlightsPage() {
        await this.launchbrowserandgotourl(this.flightsUrl);
        await this.dismissPopupIfPresent();
    }

    async openGroupBookingWithSource(sourceParam) {
        const url = `https://rocket.ixigo.com/group/index.html?p=${encodeURIComponent(sourceParam)}`;
        await this.launchbrowserandgotourl(url);
    }

    async ensureGroupBookingLinkVisible() {
        await this.groupBookingLink.waitFor({ state: 'attached', timeout: 15000 });
        await this.groupBookingLink.scrollIntoViewIfNeeded().catch(() => {});
        await this.expect(this.groupBookingLink).toBeVisible({ timeout: 10000 });
    }

    async clickGroupBooking() {
        await this.dismissPopupIfPresent();
        await this.ensureGroupBookingLinkVisible();

        // Open in same tab so navigation, Back button, and page checks work on `this.page`
        await Promise.all([
            this.page.waitForURL(/support\/group/, {
                waitUntil: 'domcontentloaded',
                timeout: 45000
            }),
            this.groupBookingLink.evaluate((el) => {
                el.removeAttribute('target');
                el.click();
            })
        ]);
        await this.page.waitForFunction(
            () => document.body && document.body.innerText.trim().length > 0,
            { timeout: 15000 }
        ).catch(() => {});
    }

    async ctrlClickGroupBooking(context) {
        await this.dismissPopupIfPresent();
        await this.ensureGroupBookingLinkVisible();

        const [newPage] = await Promise.all([
            context.waitForEvent('page'),
            this.groupBookingLink.click({ modifiers: ['Control'] })
        ]);
        await newPage.waitForLoadState('domcontentloaded');
        await newPage.waitForURL(/support\/group/, {
            waitUntil: 'domcontentloaded',
            timeout: 20000
        }).catch(() => {});
        return newPage;
    }

    async clickIxigoLogo() {
        await this.expect(this.ixigoLogo).toBeVisible({ timeout: 10000 });
        await this.ixigoLogo.click();
        await this.page.waitForURL(/^https:\/\/www\.ixigo\.com\/?$/, {
            waitUntil: 'domcontentloaded',
            timeout: 20000
        });
    }

    async openMobileMenuAndTapGroupBooking() {
        await this.ensureGroupBookingLinkVisible();
        await Promise.all([
            this.page.waitForURL(/support\/group/, {
                waitUntil: 'domcontentloaded',
                timeout: 45000
            }),
            this.groupBookingLink.evaluate((el) => {
                el.removeAttribute('target');
                el.click();
            })
        ]);
        await this.page.waitForFunction(
            () => document.body && document.body.innerText.trim().length > 0,
            { timeout: 15000 }
        ).catch(() => {});
    }

    async verifyPageHealthAndLayout() {
        await this.page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
        await this.page.waitForTimeout(1000);

        const brokenImagesCount = await this.page.evaluate(() => {
            const imgs = Array.from(document.querySelectorAll('img'));
            return imgs.filter(img => img.complete && img.naturalWidth === 0).length;
        });
        this.expect(brokenImagesCount).toBe(0);

        const hasHorizontalScroll = await this.page.evaluate(() => {
            return document.documentElement.scrollWidth > window.innerWidth;
        });
        this.expect(hasHorizontalScroll).toBeFalsy();
    }
}
