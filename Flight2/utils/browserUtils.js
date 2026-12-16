const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { AsyncLocalStorage } = require('async_hooks');
const { chromium, firefox, webkit } = require('@playwright/test');
const { ConfigReader } = require('./ConfigReader');

const sessionStorage = new AsyncLocalStorage();

/**
 * Thread/async-safe browser factory using AsyncLocalStorage (Node's per-execution ThreadLocal equivalent).
 * Manages Playwright browser, context, page, and per-scenario video recording directories.
 */
class BrowserFactory {
    static getSession() {
        return sessionStorage.getStore() || null;
    }

    static runWithSession(session, fn) {
        return sessionStorage.run(session, fn);
    }

    /**
     * Removes screenshots and videos from previous runs while ensuring target directories exist.
     */
    static clearPreviousArtifacts() {
        const dirs = [
            path.resolve(process.cwd(), 'reports', 'screenshots', 'passed'),
            path.resolve(process.cwd(), 'reports', 'screenshots', 'failed'),
            path.resolve(process.cwd(), 'reports', 'videos', 'passed'),
            path.resolve(process.cwd(), 'reports', 'videos', 'failed'),
            path.resolve(process.cwd(), 'reports', 'videos', 'temp'),
        ];
        for (const dir of dirs) {
            if (fs.existsSync(dir)) {
                for (const entry of fs.readdirSync(dir)) {
                    fs.rmSync(path.join(dir, entry), { recursive: true, force: true });
                }
            } else {
                fs.mkdirSync(dir, { recursive: true });
            }
        }
    }

    static sanitize(value) {
        return String(value || 'unknown')
            .replace(/[^a-zA-Z0-9_-]+/g, '_')
            .replace(/^_+|_+$/g, '')
            .slice(0, 100);
    }

    static formatTimestamp(date = new Date()) {
        const pad = (n, len = 2) => String(n).padStart(len, '0');
        return [
            date.getFullYear(),
            pad(date.getMonth() + 1),
            pad(date.getDate()),
            '-',
            pad(date.getHours()),
            pad(date.getMinutes()),
            pad(date.getSeconds()),
            '-',
            pad(date.getMilliseconds(), 3),
        ].join('');
    }

    static resolveBrowserType(requestedBrowser, isCI) {
        const normalized = String(requestedBrowser || 'chrome').toLowerCase();
        if (normalized === 'firefox') {
            return { browserTag: 'firefox', launcher: firefox, channel: undefined };
        }
        if (normalized === 'webkit' || normalized === 'safari') {
            return { browserTag: normalized, launcher: webkit, channel: undefined };
        }
        if (normalized === 'edge' || normalized === 'msedge') {
            return {
                browserTag: 'edge',
                launcher: chromium,
                channel: isCI ? undefined : 'msedge',
            };
        }
        if (normalized === 'chromium') {
            return { browserTag: 'chromium', launcher: chromium, channel: undefined };
        }
        return {
            browserTag: isCI ? 'chromium' : 'chrome',
            launcher: chromium,
            channel: isCI ? undefined : 'chrome',
        };
    }

    static async createSession() {
        const config = ConfigReader.getConfig();
        const { browserTag, launcher, channel } = BrowserFactory.resolveBrowserType(
            config.browser,
            config.isCI
        );

        const launchOptions = {
            headless: config.headless,
            slowMo: config.slowMo,
            ...(channel ? { channel } : {}),
        };

        const browser = await launcher.launch(launchOptions);
        const contextOptions = {
            viewport: { width: 1280, height: 720 },
        };

        let tempVideoDir = null;
        if (config.video) {
            const uniqueSuffix = `${process.pid}_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
            tempVideoDir = path.resolve(process.cwd(), 'reports', 'videos', 'temp', uniqueSuffix);
            fs.mkdirSync(tempVideoDir, { recursive: true });
            contextOptions.recordVideo = {
                dir: tempVideoDir,
                size: { width: 1280, height: 720 },
            };
        }

        const context = await browser.newContext(contextOptions);
        const page = await context.newPage();
        page.setDefaultNavigationTimeout(config.navigationTimeout);

        const session = {
            browserName: browserTag,
            browser,
            context,
            page,
            tempVideoDir,
            config,
        };

        sessionStorage.enterWith(session);
        return session;
    }

    static async saveScreenshot(page, scenarioName, status, browserName, dataRowIndex = `w${process.pid}`) {
        const config = ConfigReader.getConfig();
        if (!config.screenshots || !page || page.isClosed()) return null;

        const bucket = status === 'PASSED' ? 'passed' : 'failed';
        const dir = path.resolve(process.cwd(), 'reports', 'screenshots', bucket);
        fs.mkdirSync(dir, { recursive: true });

        const rowPart = BrowserFactory.sanitize(`${dataRowIndex}_w${process.pid}`);
        const fileName = [
            BrowserFactory.sanitize(scenarioName),
            rowPart,
            status,
            BrowserFactory.sanitize(browserName),
            BrowserFactory.formatTimestamp(),
        ].join('_') + '.png';

        const destPath = path.join(dir, fileName);
        const buffer = await page.screenshot({ path: destPath, fullPage: false, timeout: 10000 });
        return { buffer, path: destPath, fileName };
    }

    static async closeAndSaveVideo(session, scenarioName, status, activePage, activeContext, dataRowIndex = `w${process.pid}`) {
        if (!session) return null;

        const pageToSave = activePage || session.page;
        let video = null;
        try {
            if (session.config?.video && pageToSave && !pageToSave.isClosed()) {
                video = pageToSave.video();
            }
        } catch {
            video = null;
        }

        const runWithTimeout = async (promise, timeoutMs = 8000, fallback = undefined) => {
            if (!promise) return fallback;
            let timerId;
            try {
                return await Promise.race([
                    Promise.resolve(promise).catch(() => fallback),
                    new Promise((resolve) => {
                        timerId = setTimeout(() => resolve(fallback), timeoutMs);
                    }),
                ]);
            } finally {
                clearTimeout(timerId);
            }
        };

        if (pageToSave && !pageToSave.isClosed()) {
            await runWithTimeout(pageToSave.close(), 8000);
        }
        if (session.page && session.page !== pageToSave && !session.page.isClosed()) {
            await runWithTimeout(session.page.close(), 5000);
        }
        await runWithTimeout(activeContext?.close(), 8000);
        if (session.context && session.context !== activeContext) {
            await runWithTimeout(session.context.close(), 8000);
        }
        await runWithTimeout(session.browser?.close(), 8000);

        let savedVideo = null;
        if (video) {
            try {
                const rawPath = await runWithTimeout(video.path(), 10000, null);
                if (rawPath && fs.existsSync(rawPath)) {
                    const bucket = status === 'PASSED' ? 'passed' : 'failed';
                    const dir = path.resolve(process.cwd(), 'reports', 'videos', bucket);
                    fs.mkdirSync(dir, { recursive: true });

                    const rowPart = BrowserFactory.sanitize(`${dataRowIndex}_w${process.pid}`);
                    const fileName = [
                        BrowserFactory.sanitize(scenarioName),
                        rowPart,
                        status,
                        BrowserFactory.sanitize(session.browserName),
                        BrowserFactory.formatTimestamp(),
                    ].join('_') + '.webm';

                    const destPath = path.join(dir, fileName);
                    fs.copyFileSync(rawPath, destPath);
                    savedVideo = { path: destPath, fileName };
                }
            } catch {
                savedVideo = null;
            }
        }

        try {
            if (session.tempVideoDir && fs.existsSync(session.tempVideoDir)) {
                fs.rmSync(session.tempVideoDir, { recursive: true, force: true });
            }
        } catch {
            // Ignore locked temp video files on Windows
        }
        return savedVideo;
    }
}

module.exports = { BrowserFactory };
