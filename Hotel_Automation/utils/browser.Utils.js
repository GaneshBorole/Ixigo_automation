import { chromium, firefox, webkit } from '@playwright/test';

export const SUPPORTED_BROWSERS = ['chromium', 'firefox', 'webkit'];

export const DESKTOP_USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

const BROWSER_LAUNCHERS = {
  chromium: (headed) => chromium.launch({ headless: !headed }),
  firefox: (headed) => firefox.launch({ headless: !headed }),
  webkit: (headed) => webkit.launch({ headless: !headed }),
};

export function resolveBrowserName(explicitBrowser) {
  const candidate = (explicitBrowser || process.env.BROWSER || 'chromium').toLowerCase().trim();
  if (!BROWSER_LAUNCHERS[candidate]) {
    throw new Error(
      `Unsupported browser "${candidate}". Supported: ${Object.keys(BROWSER_LAUNCHERS).join(', ')}`
    );
  }
  return candidate;
}

export async function launchBrowser(browserName, { headed = false } = {}) {
  const resolved = resolveBrowserName(browserName);
  return BROWSER_LAUNCHERS[resolved](headed);
}

export async function createBrowserContext(browser, viewport = { width: 1280, height: 720 }) {
  const recordVideo = {
    dir: 'reports/videos/temp',
    size: viewport,
  };

  return browser.newContext({
    serviceWorkers: 'block',
    userAgent: DESKTOP_USER_AGENT,
    viewport,
    recordVideo,
  });
}

export async function closeBrowser(browser) {
  if (browser) {
    await browser.close();
  }
}
