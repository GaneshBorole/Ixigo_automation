import { chromium, firefox, webkit, devices } from '@playwright/test';

export const SUPPORTED_BROWSERS = ['chromium', 'firefox', 'webkit'];
export const BASE_URL = 'https://www.ixigo.com';

export const DESKTOP_USER_AGENT =
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

const BROWSER_LAUNCHERS = {
    chromium: (headed) => chromium.launch({ headless: !headed }),
    firefox: (headed) => firefox.launch({ headless: !headed }),
    webkit: (headed) => webkit.launch({ headless: !headed }),
    chrome: (headed) => chromium.launch({ channel: 'chrome', headless: !headed }),
    msedge: (headed) => chromium.launch({ channel: 'msedge', headless: !headed }),
};

/**
 * Resolve target browser name from explicit argument, CLI profile, or env var.
 * @param {string} [explicitBrowser]
 */
export function resolveBrowserName(explicitBrowser) {
    const candidate = (explicitBrowser || process.env.BROWSER || 'chromium').toLowerCase().trim();
    if (!BROWSER_LAUNCHERS[candidate]) {
        throw new Error(
            `Unsupported browser "${candidate}". Supported: ${Object.keys(BROWSER_LAUNCHERS).join(', ')}`
        );
    }
    return candidate;
}

export const getBrowserName = resolveBrowserName;

/**
 * Launch a Playwright browser instance by name.
 * @param {string} [browserName]
 * @param {{ headed?: boolean }} [options]
 */
export async function launchBrowser(browserName, { headed = false } = {}) {
    const resolved = resolveBrowserName(browserName);
    return BROWSER_LAUNCHERS[resolved](headed);
}

/**
 * Create an isolated browser context configured safely across Chromium, Firefox, and WebKit.
 * @param {import('@playwright/test').Browser} browser
 * @param {string} [browserName='chromium']
 * @param {{ isMobile?: boolean, viewport?: { width: number, height: number } }} [options]
 */
export async function createBrowserContext(browser, browserName = 'chromium', { isMobile = false, viewport } = {}) {
    const resolved = resolveBrowserName(browserName);
    const recordVideo = {
        dir: 'reports/videos/temp',
        size: isMobile ? { width: 390, height: 844 } : { width: 1280, height: 720 },
    };

    if (isMobile) {
        const iphone = devices['iPhone 12'];
        if (resolved === 'firefox') {
            // Firefox does not support `isMobile` in newContext; apply mobile viewport and UA instead.
            return browser.newContext({
                baseURL: 'https://www.ixigo.com',
                serviceWorkers: 'block',
                userAgent: iphone.userAgent,
                viewport: viewport || iphone.viewport,
                recordVideo,
            });
        }
        return browser.newContext({
            baseURL: 'https://www.ixigo.com',
            serviceWorkers: 'block',
            ...iphone,
            ...(viewport ? { viewport } : {}),
            recordVideo,
        });
    }

    return browser.newContext({
        baseURL: 'https://www.ixigo.com',
        serviceWorkers: 'block',
        userAgent: DESKTOP_USER_AGENT,
        ...(viewport ? { viewport } : {}),
        recordVideo,
    });
}

/**
 * Safely close a browser instance if open.
 * @param {import('@playwright/test').Browser | null | undefined} browser
 */
export async function closeBrowser(browser) {
    if (browser) {
        await browser.close();
    }
}
