const fs = require('fs');
const path = require('path');

/**
 * Remove terminal ANSI color codes so error messages look clean inside HTML reports.
 * @param {string} text
 * @returns {string}
 */
function stripAnsi(text) {
  return String(text || '').replace(/\x1B\[[0-9;]*[A-Za-z]/g, '');
}

/**
 * Escape special HTML characters to prevent broken markup.
 * @param {string} text
 * @returns {string}
 */
function escapeHtml(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Format milliseconds into a readable duration string (e.g. "2.4s" or "1m 12s").
 * @param {number} ms
 * @returns {string}
 */
function formatDuration(ms) {
  const safeMs = Math.max(0, Number(ms) || 0);
  if (safeMs < 1000) return `${Math.round(safeMs)}ms`;
  const totalSec = safeMs / 1000;
  if (totalSec < 60) return `${totalSec.toFixed(1)}s`;
  const mins = Math.floor(totalSec / 60);
  const secs = Math.round(totalSec % 60);
  return `${mins}m ${secs}s`;
}

/**
 * Render one HTML file (either the full customized report or the failed-only report).
 */
function buildHtmlReport({ title, subtitle, records, totalCount, passedCount, failedCount, skippedCount, totalDurationMs, siblingLabel, siblingHref, isFailedOnly }) {
  const passRate = totalCount > 0 ? ((passedCount / totalCount) * 100).toFixed(1) : '0.0';
  const generatedAt = new Date().toLocaleString();

  const rowsHtml = records
    .map((item, idx) => {
      const statusLower = item.status.toLowerCase();
      const tagsHtml = (item.tags || [])
        .map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`)
        .join(' ');
      const errorHtml = item.errorMessage
        ? `<div class="error-box">${
            item.failedStep ? `<div class="failed-step">Failed Step: ${escapeHtml(item.failedStep)}</div>` : ''
          }<pre>${escapeHtml(stripAnsi(item.errorMessage))}</pre></div>`
        : '<span class="muted">—</span>';
      const screenshotHtml = item.screenshotPath
        ? `<a href="${escapeHtml(item.screenshotPath)}" target="_blank" title="Open full screenshot"><img class="thumb" src="${escapeHtml(item.screenshotPath)}" alt="Screenshot" /></a>`
        : '<span class="muted">None</span>';
      const videoHtml = item.videoPath
        ? `<a class="btn-link" href="${escapeHtml(item.videoPath)}" target="_blank">Watch Video</a>`
        : '<span class="muted">None</span>';

      return `
        <tr class="test-row" data-status="${escapeHtml(statusLower)}">
          <td>${idx + 1}</td>
          <td><span class="badge badge-${escapeHtml(statusLower)}">${escapeHtml(item.status)}</span></td>
          <td><span class="browser-pill">${escapeHtml((item.browser || '').toUpperCase())}</span></td>
          <td>
            <div class="suite-name">${escapeHtml(item.suite || '')}</div>
            <div class="test-name">${escapeHtml(item.name || '')}</div>
            ${tagsHtml ? `<div class="tags">${tagsHtml}</div>` : ''}
          </td>
          <td>${formatDuration(item.durationMs)}</td>
          <td>${errorHtml}</td>
          <td>${screenshotHtml}</td>
          <td>${videoHtml}</td>
        </tr>`;
    })
    .join('\n');

  const emptyBanner = isFailedOnly && records.length === 0
    ? `<div class="empty-pass">All ${totalCount} test cases passed — 0 failures in this run!</div>`
    : records.length === 0
    ? `<div class="empty-neutral">No test results recorded in this run.</div>`
    : '';

  const filterBarHtml = !isFailedOnly
    ? `<div class="controls">
        <div class="filters">
          <button class="filter-btn active" onclick="filterRows('all', this)">All (${totalCount})</button>
          <button class="filter-btn" onclick="filterRows('passed', this)">Passed (${passedCount})</button>
          <button class="filter-btn" onclick="filterRows('failed', this)">Failed (${failedCount})</button>
        </div>
        <input id="searchBox" type="text" placeholder="Search test case, feature, or error..." oninput="searchRows(this.value)" />
      </div>`
    : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; font-family: "Segoe UI", Arial, sans-serif; background: #f4f6fb; color: #1f2937; }
    .container { max-width: 1360px; margin: 0 auto; padding: 24px; }
    .header { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; background: #111827; color: #fff; padding: 20px 24px; border-radius: 12px; }
    .header h1 { margin: 0; font-size: 22px; }
    .header .sub { margin-top: 6px; font-size: 13px; color: #cbd5e1; }
    .switch-btn { display: inline-block; padding: 10px 16px; background: #2563eb; color: #fff; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 13px; }
    .switch-btn:hover { background: #1d4ed8; }
    .cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 14px; margin: 20px 0; }
    .card { background: #fff; border-radius: 10px; padding: 16px; box-shadow: 0 1px 4px rgba(0,0,0,0.08); border-left: 4px solid #64748b; }
    .card.pass { border-left-color: #16a34a; }
    .card.fail { border-left-color: #dc2626; }
    .card.rate { border-left-color: #2563eb; }
    .card .label { font-size: 12px; text-transform: uppercase; color: #6b7280; font-weight: 600; }
    .card .value { font-size: 26px; font-weight: 700; margin-top: 6px; }
    .controls { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 12px; margin-bottom: 14px; }
    .filters { display: flex; gap: 8px; }
    .filter-btn { border: 1px solid #cbd5e1; background: #fff; padding: 8px 14px; border-radius: 8px; cursor: pointer; font-weight: 600; font-size: 13px; }
    .filter-btn.active { background: #111827; color: #fff; border-color: #111827; }
    #searchBox { min-width: 280px; padding: 8px 12px; border: 1px solid #cbd5e1; border-radius: 8px; font-size: 13px; }
    .table-wrap { background: #fff; border-radius: 12px; box-shadow: 0 1px 4px rgba(0,0,0,0.08); overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th, td { padding: 12px 14px; text-align: left; vertical-align: top; border-bottom: 1px solid #e5e7eb; }
    th { background: #f8fafc; font-weight: 700; color: #374151; white-space: nowrap; }
    .badge { display: inline-block; padding: 4px 10px; border-radius: 999px; font-size: 11px; font-weight: 700; }
    .badge-passed { background: #dcfce7; color: #166534; }
    .badge-failed { background: #fee2e2; color: #991b1b; }
    .badge-skipped { background: #fef3c7; color: #92400e; }
    .browser-pill { display: inline-block; padding: 3px 8px; border-radius: 6px; background: #e2e8f0; font-weight: 600; font-size: 11px; }
    .suite-name { font-size: 12px; color: #6b7280; margin-bottom: 3px; }
    .test-name { font-weight: 600; color: #111827; }
    .tags { margin-top: 6px; display: flex; flex-wrap: wrap; gap: 4px; }
    .tag { background: #eff6ff; color: #1d4ed8; padding: 2px 6px; border-radius: 4px; font-size: 11px; }
    .error-box { background: #fef2f2; border: 1px solid #fecaca; border-radius: 8px; padding: 8px 10px; max-width: 420px; }
    .failed-step { font-weight: 700; color: #991b1b; margin-bottom: 6px; font-size: 12px; }
    .error-box pre { margin: 0; white-space: pre-wrap; word-break: break-word; font-family: Consolas, monospace; font-size: 11px; color: #7f1d1d; max-height: 160px; overflow-y: auto; }
    .thumb { width: 120px; height: 68px; object-fit: cover; border-radius: 6px; border: 1px solid #cbd5e1; }
    .btn-link { display: inline-block; padding: 6px 10px; background: #0f766e; color: #fff; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 12px; white-space: nowrap; }
    .btn-link:hover { background: #115e59; }
    .muted { color: #9ca3af; }
    .empty-pass { padding: 24px; text-align: center; font-weight: 700; color: #166534; background: #dcfce7; border-radius: 10px; margin-top: 12px; }
    .empty-neutral { padding: 24px; text-align: center; color: #4b5563; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div>
        <h1>${escapeHtml(title)}</h1>
        <div class="sub">${escapeHtml(subtitle)} | Generated: ${escapeHtml(generatedAt)} | Duration: ${formatDuration(totalDurationMs)}</div>
      </div>
      <a class="switch-btn" href="${escapeHtml(siblingHref)}">${escapeHtml(siblingLabel)}</a>
    </div>

    <div class="cards">
      <div class="card"><div class="label">Total</div><div class="value">${totalCount}</div></div>
      <div class="card pass"><div class="label">Passed</div><div class="value">${passedCount}</div></div>
      <div class="card fail"><div class="label">Failed</div><div class="value">${failedCount}</div></div>
      <div class="card"><div class="label">Skipped</div><div class="value">${skippedCount}</div></div>
      <div class="card rate"><div class="label">Pass Rate</div><div class="value">${passRate}%</div></div>
    </div>

    ${filterBarHtml}
    ${emptyBanner}

    ${records.length > 0 ? `<div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Status</th>
            <th>Browser</th>
            <th>Feature / Test Case</th>
            <th>Duration</th>
            <th>Failure Details</th>
            <th>Screenshot</th>
            <th>Video</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHtml}
        </tbody>
      </table>
    </div>` : ''}
  </div>

  <script>
    let activeStatus = 'all';
    let searchQuery = '';
    function applyFilters() {
      const rows = document.querySelectorAll('.test-row');
      rows.forEach((row) => {
        const matchesStatus = activeStatus === 'all' || row.dataset.status === activeStatus;
        const matchesText = !searchQuery || row.innerText.toLowerCase().includes(searchQuery);
        row.style.display = matchesStatus && matchesText ? '' : 'none';
      });
    }
    function filterRows(status, btn) {
      activeStatus = status;
      document.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
      if (btn) btn.classList.add('active');
      applyFilters();
    }
    function searchRows(val) {
      searchQuery = String(val || '').toLowerCase().trim();
      applyFilters();
    }
  </script>
</body>
</html>`;
}

/**
 * Write both the full customized HTML report and a separate failed-only HTML report.
 * @param {object} options
 * @param {string} options.title
 * @param {string} options.subtitle
 * @param {string} options.outputDir
 * @param {string} options.fullFileName
 * @param {string} options.failedFileName
 * @param {Array<object>} options.records
 * @param {number} [options.totalDurationMs]
 */
function writeCustomReportPair({
  title,
  subtitle,
  outputDir,
  fullFileName,
  failedFileName,
  records,
  totalDurationMs = 0,
}) {
  fs.mkdirSync(outputDir, { recursive: true });

  const totalCount = records.length;
  const passedCount = records.filter((r) => r.status === 'PASSED').length;
  const failedRecords = records.filter((r) => r.status === 'FAILED');
  const failedCount = failedRecords.length;
  const skippedCount = totalCount - passedCount - failedCount;
  const computedDuration =
    totalDurationMs || records.reduce((sum, r) => sum + (Number(r.durationMs) || 0), 0);

  const fullPath = path.join(outputDir, fullFileName);
  const failedPath = path.join(outputDir, failedFileName);

  const fullHtml = buildHtmlReport({
    title,
    subtitle,
    records,
    totalCount,
    passedCount,
    failedCount,
    skippedCount,
    totalDurationMs: computedDuration,
    siblingLabel: `View Failed Only (${failedCount})`,
    siblingHref: failedFileName,
    isFailedOnly: false,
  });

  const failedHtml = buildHtmlReport({
    title: `${title} - Failed Test Cases`,
    subtitle: `${subtitle} (Showing Failed Cases Only)`,
    records: failedRecords,
    totalCount,
    passedCount,
    failedCount,
    skippedCount,
    totalDurationMs: computedDuration,
    siblingLabel: `View Full Report (${totalCount})`,
    siblingHref: fullFileName,
    isFailedOnly: true,
  });

  fs.writeFileSync(fullPath, fullHtml, 'utf-8');
  fs.writeFileSync(failedPath, failedHtml, 'utf-8');

  return { fullPath, failedPath, totalCount, passedCount, failedCount };
}

module.exports = { writeCustomReportPair };
