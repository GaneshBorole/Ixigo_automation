// tests/BaseLibrary/MediaReporter.js
const { ensureReportMediaDirs, savePlaywrightTestMedia } = require('../../utils/browserLauncher');

class MediaReporter {
  onBegin() {
    ensureReportMediaDirs();
  }

  onTestEnd(test, result) {
    savePlaywrightTestMedia(test, result);
  }
}

module.exports = MediaReporter;
