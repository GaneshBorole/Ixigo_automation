const path = require('path');
const { writeCustomReportPair } = require('./customReportGenerator');

/**
 * Playwright custom reporter that writes:
 * 1) playwright-report/custom-playwright-report.html (All tests with screenshots & videos)
 * 2) playwright-report/failed-playwright-report.html (Only failed tests with error details)
 */
class PlaywrightCustomReporter {
  constructor() {
    this.records = [];
    this.startTime = Date.now();
    this.reportDir = path.resolve(process.cwd(), 'playwright-report');
  }

  onBegin() {
    this.startTime = Date.now();
    this.records = [];
  }

  onTestEnd(test, result) {
    const projectName = test.parent?.project()?.name || 'chromium';
    const suiteTitle = test.parent?.title || path.basename(test.location?.file || 'Test');
    const status =
      result.status === 'passed'
        ? 'PASSED'
        : result.status === 'skipped'
        ? 'SKIPPED'
        : 'FAILED';

    const screenshotAttachment = (result.attachments || []).find(
      (a) => a.name === 'screenshot' && a.path
    );
    const videoAttachment = (result.attachments || []).find(
      (a) => a.name === 'video' && a.path
    );

    const toRel = (targetPath) =>
      targetPath ? path.relative(this.reportDir, targetPath).replace(/\\/g, '/') : '';

    const errorMessage = (result.errors || [])
      .map((err) => err.stack || err.message || String(err))
      .join('\n\n');

    this.records.push({
      suite: suiteTitle,
      name: test.title,
      tags: [],
      browser: projectName,
      status,
      durationMs: result.duration || 0,
      failedStep: '',
      errorMessage,
      screenshotPath: toRel(screenshotAttachment?.path),
      videoPath: toRel(videoAttachment?.path),
    });
  }

  onEnd() {
    if (this.records.length === 0) return;

    const { fullPath, failedPath, failedCount } = writeCustomReportPair({
      title: 'Playwright Train Automation - Customized Report',
      subtitle: 'All Executed Test Cases with Screenshots, Videos & Errors',
      outputDir: this.reportDir,
      fullFileName: 'custom-playwright-report.html',
      failedFileName: 'failed-playwright-report.html',
      records: this.records,
      totalDurationMs: Date.now() - this.startTime,
    });

    console.log(`\nCustom Playwright Report : ${fullPath}`);
    console.log(`Failed Playwright Report : ${failedPath} (Failed: ${failedCount})`);
  }
}

module.exports = PlaywrightCustomReporter;
