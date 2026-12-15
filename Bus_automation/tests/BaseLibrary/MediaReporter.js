const fs = require('fs');
const path = require('path');

const REPORTS_DIR = path.resolve(__dirname, '../../reports');
const SCREENSHOT_DIR = path.join(REPORTS_DIR, 'screenshot');
const VIDEO_DIR = path.join(REPORTS_DIR, 'videos');
const TEMP_VIDEO_DIR = path.join(REPORTS_DIR, '.tmp-videos');

class MediaReporter {
  static ensureDirectories() {
    for (const sub of ['passed', 'failed']) {
      fs.mkdirSync(path.join(SCREENSHOT_DIR, sub), { recursive: true });
      fs.mkdirSync(path.join(VIDEO_DIR, sub), { recursive: true });
    }
    fs.mkdirSync(TEMP_VIDEO_DIR, { recursive: true });
  }

  static getTempVideoDir() {
    MediaReporter.ensureDirectories();
    return TEMP_VIDEO_DIR;
  }

  static sanitizeName(name) {
    return String(name || 'scenario')
      .replace(/[^a-zA-Z0-9_-]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 80);
  }

  static getStatusFolder(isPassed) {
    return isPassed ? 'passed' : 'failed';
  }

  /**
   * Captures a screenshot and saves it under reports/screenshot/{passed|failed}.
   * @param {import('@playwright/test').Page} page
   * @param {string} scenarioName
   * @param {boolean} isPassed
   * @param {string} [browserName]
   */
  static async saveScreenshot(page, scenarioName, isPassed, browserName = 'chromium') {
    if (!page) return null;
    MediaReporter.ensureDirectories();
    const folder = MediaReporter.getStatusFolder(isPassed);
    const fileName = `${MediaReporter.sanitizeName(scenarioName)}_${browserName}_${Date.now()}.png`;
    const filePath = path.join(SCREENSHOT_DIR, folder, fileName);
    const buffer = await page.screenshot({ path: filePath, timeout: 10000 });
    return { buffer, filePath };
  }

  /**
   * Moves the recorded Playwright video into reports/videos/{passed|failed} after page/context close.
   * @param {import('@playwright/test').Video | null} video
   * @param {string} scenarioName
   * @param {boolean} isPassed
   * @param {string} [browserName]
   */
  static async saveVideo(video, scenarioName, isPassed, browserName = 'chromium') {
    if (!video) return null;
    MediaReporter.ensureDirectories();
    try {
      const sourcePath = await video.path();
      if (!sourcePath || !fs.existsSync(sourcePath)) return null;
      const folder = MediaReporter.getStatusFolder(isPassed);
      const ext = path.extname(sourcePath) || '.webm';
      const fileName = `${MediaReporter.sanitizeName(scenarioName)}_${browserName}_${Date.now()}${ext}`;
      const targetPath = path.join(VIDEO_DIR, folder, fileName);
      fs.renameSync(sourcePath, targetPath);
      return targetPath;
    } catch {
      return null;
    }
  }
}

module.exports = { MediaReporter };
