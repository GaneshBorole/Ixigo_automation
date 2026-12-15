import fs from 'fs';
import path from 'path';
import { Before, After, setDefaultTimeout } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import configReaderPkg from '../../utils/ConfigReader.js';
import browserFactoryPkg from '../../utils/browserUtils.js';
import { FlightSearchPageActions } from '../../tests/PageActions/FlightSearchPageActions.spec.js';

const { ConfigReader } = configReaderPkg;
const { BrowserFactory } = browserFactoryPkg;

const initialConfig = ConfigReader.getConfig();
setDefaultTimeout(initialConfig.timeout);

Before(async function () {
    const session = await BrowserFactory.createSession();
    this.session = session;
    this.browserName = session.browserName;
    this.browser = session.browser;
    this.context = session.context;
    this.page = session.page;
    this.expect = expect;
    this.flightSearchPage = new FlightSearchPageActions(this.page, expect);
});

After(async function (scenario) {
    const rawStatus = String(scenario?.result?.status || 'FAILED').toUpperCase();
    const status = rawStatus === 'PASSED' ? 'PASSED' : 'FAILED';
    const scenarioName = scenario?.pickle?.name || 'scenario';
    const dataRowIndex = this.dataRowIndex || `row_${scenario?.pickle?.astNodeIds?.length || 1}`;
    const targetPage = this.activeGroupPage && !this.activeGroupPage.isClosed()
        ? this.activeGroupPage
        : this.page;

    try {
        const screenshot = await BrowserFactory.saveScreenshot(
            targetPage,
            scenarioName,
            status,
            this.browserName || 'chrome',
            dataRowIndex
        );
        if (screenshot?.buffer) {
            await this.attach(screenshot.buffer, 'image/png');
        }
    } catch {
        // Ignore screenshot errors if page/context is already closed
    }

    try {
        const savedVideo = await BrowserFactory.closeAndSaveVideo(
            this.session,
            scenarioName,
            status,
            targetPage,
            this.context,
            dataRowIndex
        );
        if (savedVideo?.path && fs.existsSync(savedVideo.path)) {
            await this.attach(fs.readFileSync(savedVideo.path), 'video/webm');
            await this.attach(
                `Video: ${path.relative(process.cwd(), savedVideo.path).replace(/\\/g, '/')}`,
                'text/plain'
            );
        }
    } catch {
        await this.page?.close().catch(() => {});
        await this.context?.close().catch(() => {});
        await this.browser?.close().catch(() => {});
    }
});
