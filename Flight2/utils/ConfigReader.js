const fs = require('fs');
const path = require('path');

/**
 * Loads configuration from config.properties and applies environment variable overrides.
 */
class ConfigReader {
    static parseProperties(filePath) {
        const result = {};
        if (!fs.existsSync(filePath)) return result;

        const lines = fs.readFileSync(filePath, 'utf-8').split(/\r?\n/);
        for (const rawLine of lines) {
            const line = rawLine.trim();
            if (!line || line.startsWith('#') || line.startsWith('!')) continue;
            const eqIdx = line.indexOf('=');
            if (eqIdx === -1) continue;
            const key = line.slice(0, eqIdx).trim();
            const value = line.slice(eqIdx + 1).trim();
            result[key] = value;
        }
        return result;
    }

    static toBoolean(value, fallback) {
        if (value === undefined || value === null || value === '') return fallback;
        return String(value).toLowerCase() === 'true';
    }

    static toNumber(value, fallback, min = 1) {
        const parsed = Number.parseInt(value, 10);
        return Number.isFinite(parsed) && parsed >= min ? parsed : fallback;
    }

    static getConfig() {
        const propsPath = path.resolve(process.cwd(), 'config.properties');
        const props = ConfigReader.parseProperties(propsPath);
        const isCI = ConfigReader.toBoolean(process.env.CI, false);

        const browser = (
            process.env.BROWSER ||
            process.env.npm_config_browser ||
            props.browser ||
            'chrome'
        ).toLowerCase();

        const headless = process.env.HEADLESS !== undefined
            ? ConfigReader.toBoolean(process.env.HEADLESS, isCI)
            : (isCI ? true : ConfigReader.toBoolean(props.headless, false));

        const parallel = ConfigReader.toNumber(
            process.env.PARALLEL || process.env.WORKERS || process.env.CUCUMBER_PARALLEL || props.parallel,
            2,
            1
        );

        const slowMo = process.env.SLOW_MO !== undefined
            ? ConfigReader.toNumber(process.env.SLOW_MO, 0, 0)
            : (isCI ? 0 : ConfigReader.toNumber(props.slowMo, 400, 0));

        return {
            browser,
            headless,
            parallel,
            slowMo,
            baseUrl: process.env.BASE_URL || props.baseUrl || 'https://www.ixigo.com',
            timeout: ConfigReader.toNumber(process.env.TIMEOUT || props.timeout, 90000),
            navigationTimeout: ConfigReader.toNumber(
                process.env.NAVIGATION_TIMEOUT || props.navigationTimeout,
                60000
            ),
            screenshots: ConfigReader.toBoolean(process.env.SCREENSHOTS ?? props.screenshots, true),
            video: ConfigReader.toBoolean(process.env.VIDEO ?? props.video, true),
            isCI,
        };
    }
}

module.exports = { ConfigReader };
