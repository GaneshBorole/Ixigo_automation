const fs = require('fs');
const path = require('path');
const { BrowserFactory } = require('./browserUtils');

/**
 * Playwright reporter that copies every test's screenshot and video (passed and failed)
 * into reports/screenshots/{passed|failed} and reports/videos/{passed|failed}.
 */
class ScreenshotReporter {
    constructor() {
        this.screenshotsRoot = path.resolve(process.cwd(), 'reports', 'screenshots');
        this.videosRoot = path.resolve(process.cwd(), 'reports', 'videos');
    }

    onBegin() {
        for (const sub of ['passed', 'failed']) {
            fs.mkdirSync(path.join(this.screenshotsRoot, sub), { recursive: true });
            fs.mkdirSync(path.join(this.videosRoot, sub), { recursive: true });
        }
    }

    saveAttachment(attachment, destDir, fileName) {
        fs.mkdirSync(destDir, { recursive: true });
        const destPath = path.join(destDir, fileName);
        if (attachment.path && fs.existsSync(attachment.path)) {
            fs.copyFileSync(attachment.path, destPath);
        } else if (attachment.body) {
            fs.writeFileSync(destPath, attachment.body);
        }
    }

    onTestEnd(test, result) {
        const rawStatus = String(result.status || 'failed').toUpperCase();
        const status = rawStatus === 'PASSED' ? 'PASSED' : 'FAILED';
        const bucket = status === 'PASSED' ? 'passed' : 'failed';
        const browserName = BrowserFactory.sanitize(test.parent?.project()?.name || 'browser');
        const testTitle = BrowserFactory.sanitize(test.title);
        const rowPart = BrowserFactory.sanitize(`row_w${result.workerIndex ?? 0}`);
        const timestamp = BrowserFactory.formatTimestamp();

        const screenshots = (result.attachments || []).filter(
            (att) => att.name === 'screenshot' || att.contentType === 'image/png'
        );
        screenshots.forEach((att, idx) => {
            const suffix = screenshots.length > 1 ? `_${idx + 1}` : '';
            const fileName = `${testTitle}_${rowPart}_${status}_${browserName}_${timestamp}${suffix}.png`;
            this.saveAttachment(att, path.join(this.screenshotsRoot, bucket), fileName);
        });

        const videos = (result.attachments || []).filter(
            (att) => att.name === 'video' || att.contentType === 'video/webm'
        );
        videos.forEach((att, idx) => {
            const suffix = videos.length > 1 ? `_${idx + 1}` : '';
            const fileName = `${testTitle}_${rowPart}_${status}_${browserName}_${timestamp}${suffix}.webm`;
            this.saveAttachment(att, path.join(this.videosRoot, bucket), fileName);
        });
    }
}

module.exports = ScreenshotReporter;
