const { chromium, firefox, webkit } = require('@playwright/test');

const SUPPORTED_BROWSERS = ['chromium', 'firefox', 'webkit'];

function getBrowserName(explicitBrowserName) {
  const flagBrowserName = SUPPORTED_BROWSERS.find((name) =>
    process.argv.includes(`--${name}`),
  );
  const browserArg = process.argv.find((arg) => arg.startsWith('--browser='));
  const argBrowserName = browserArg
    ? browserArg.slice('--browser='.length)
    : undefined;
  const profileArg = process.argv.find((arg) => arg.startsWith('--profile='));
  const profileBrowserName = profileArg
    ? profileArg.slice('--profile='.length)
    : undefined;

  const browserName = (
    explicitBrowserName ||
    process.env.BROWSER ||
    process.env.npm_config_browser ||
    flagBrowserName ||
    argBrowserName ||
    profileBrowserName ||
    'chromium'
  ).toLowerCase();

  if (!SUPPORTED_BROWSERS.includes(browserName)) {
    throw new Error(
      `Unsupported browser "${browserName}". Use one of: ${SUPPORTED_BROWSERS.join(', ')}.`,
    );
  }

  return browserName;
}

async function launchBrowser(explicitBrowserName) {
  const browserName = getBrowserName(explicitBrowserName);
  const browserTypes = { chromium, firefox, webkit };
  const forceHeaded = process.argv.includes('--headed') || process.env.HEADLESS === 'false';
  const forceHeadless = process.argv.includes('--headless') || process.env.HEADLESS === 'true';
  const defaultHeadless =
    Boolean(process.env.CI) || (process.platform === 'win32' && browserName === 'webkit');
  const headless = forceHeaded ? false : forceHeadless || defaultHeadless;

  return {
    browserName,
    browser: await browserTypes[browserName].launch({
      headless,
    }),
  };
}

module.exports = {
  SUPPORTED_BROWSERS,
  getBrowserName,
  launchBrowser,
};
