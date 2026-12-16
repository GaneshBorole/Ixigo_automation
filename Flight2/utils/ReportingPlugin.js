const fs = require('fs');
const path = require('path');
const { BrowserFactory } = require('./browserUtils');
const { ConfigReader } = require('./ConfigReader');

/**
 * Formats a Date using exact ddMMyyyy (capital MM = month) and HHmmss patterns.
 *
 * @param {Date} [date]
 * @returns {{ ddMMyyyy: string, HHmmss: string, stamp: string, displayDateTime: string, iso: string }}
 */
function formatTimestampParts(date = new Date()) {
    const pad = (n) => String(n).padStart(2, '0');
    const dd = pad(date.getDate());
    const MM = pad(date.getMonth() + 1);
    const yyyy = String(date.getFullYear());
    const HH = pad(date.getHours());
    const mm = pad(date.getMinutes());
    const ss = pad(date.getSeconds());

    const ddMMyyyy = `${dd}${MM}${yyyy}`;
    const HHmmss = `${HH}${mm}${ss}`;

    return {
        ddMMyyyy,
        HHmmss,
        stamp: `${ddMMyyyy}_${HHmmss}`,
        displayDateTime: `${dd}/${MM}/${yyyy} ${HH}:${mm}:${ss}`,
        iso: date.toISOString(),
    };
}

function sanitizeName(value) {
    return String(value || 'Run')
        .replace(/[^a-zA-Z0-9_-]+/g, '_')
        .replace(/^_+|_+$/g, '')
        .slice(0, 80) || 'Run';
}

function toTitlePascal(rawName) {
    const base = path.basename(rawName, path.extname(rawName));
    if (!base) return 'AllFeatures';
    return base
        .split(/[^a-zA-Z0-9]+/)
        .filter(Boolean)
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join('');
}

/**
 * Resolves a clean folder-or-test name from CLI arguments (tag, feature file, or folder).
 *
 * @param {string[]} [argv]
 * @returns {string}
 */
function resolveRunName(argv = process.argv.slice(2)) {
    const args = Array.isArray(argv) ? argv : [];

    // 1. Prefer explicit test case / scenario tag if supplied (e.g. @TC_Plan_01)
    for (let i = 0; i < args.length; i++) {
        if ((args[i] === '--tags' || args[i] === '-t') && i + 1 < args.length) {
            const tagExpr = String(args[i + 1] || '');
            const tcMatch = /@((?:TC|REQ|S\d+)_[A-Za-z0-9_-]+)/i.exec(tagExpr);
            if (tcMatch) {
                return sanitizeName(tcMatch[1]);
            }
            const firstTagMatch = /@([A-Za-z0-9_-]+)/.exec(tagExpr);
            if (firstTagMatch) {
                return sanitizeName(toTitlePascal(firstTagMatch[1]));
            }
        }
    }

    // 2. Check explicit .feature file or folder path arguments
    const pathArgs = args.filter(
        (arg) =>
            arg &&
            !arg.startsWith('-') &&
            !/^cucumber\.js$/i.test(path.basename(arg)) &&
            (/\.feature$/i.test(arg) || /[\\/]/.test(arg) || fs.existsSync(arg))
    );

    if (pathArgs.length === 1) {
        const target = pathArgs[0].replace(/\\/g, '/').replace(/\/+$/, '');
        if (/\.feature$/i.test(target) && !target.includes('*')) {
            return sanitizeName(toTitlePascal(target));
        }
        if (/BDD\/features$/i.test(target) || target.includes('**')) {
            return 'AllFeatures';
        }
        return sanitizeName(toTitlePascal(path.basename(target)));
    }

    if (pathArgs.length > 1) {
        return 'MultiSuite';
    }

    // 3. Check explicit profile argument (e.g. -p flightSearch / --profile planTrip)
    for (let i = 0; i < args.length; i++) {
        if ((args[i] === '-p' || args[i] === '--profile') && i + 1 < args.length) {
            const profileName = String(args[i + 1] || '').trim();
            if (profileName && profileName.toLowerCase() !== 'default') {
                return sanitizeName(toTitlePascal(profileName));
            }
        }
    }

    return 'AllFeatures';
}

/**
 * Creates (and ensures on disk) the timestamped report directory and exact 4 output file paths.
 *
 * @param {object} [opts]
 * @param {string[]} [opts.argv]
 * @param {string} [opts.browser]
 * @param {string} [opts.sharedStamp]
 * @param {string} [opts.runLabel]
 * @param {boolean} [opts.includeBrowserInFolder]
 */
function createRunReportContext(opts = {}) {
    const ts = opts.sharedStamp
        ? {
            stamp: opts.sharedStamp,
            displayDateTime: opts.displayDateTime || formatTimestampParts().displayDateTime,
        }
        : formatTimestampParts(new Date());

    const config = ConfigReader.getConfig();
    const runLabel = sanitizeName(opts.runLabel || resolveRunName(opts.argv));
    const browserTag = sanitizeName(
        BrowserFactory.resolveBrowserType(opts.browser || config.browser, config.isCI).browserTag
    ).toLowerCase();
    const folderBase = opts.includeBrowserInFolder
        ? `${runLabel}_${browserTag}_${ts.stamp}`
        : `${runLabel}_${ts.stamp}`;

    const reportDirRel = path.posix.join('reports', folderBase);
    const reportDir = path.resolve(process.cwd(), reportDirRel);
    fs.mkdirSync(reportDir, { recursive: true });

    const allureFailedDir = path.resolve(process.cwd(), 'reports', 'allure-failed');
    fs.mkdirSync(allureFailedDir, { recursive: true });

    return {
        reportDir,
        reportDirRel,
        allureFailedDir,
        folderName: folderBase,
        stamp: ts.stamp,
        displayDateTime: ts.displayDateTime,
        runLabel,
        browserName: browserTag,
        htmlPath: path.posix.join(reportDirRel, `cucumber-report_${ts.stamp}.html`),
        jsonPath: path.posix.join(reportDirRel, `cucumber-report_${ts.stamp}.json`),
        failedReportPath: path.join(reportDir, `failed-report_${ts.stamp}.html`),
        allureFailedReportPath: path.join(allureFailedDir, `failed-report_${folderBase}.html`),
        customReportPath: path.join(reportDir, `custom-report_${ts.stamp}.html`),
    };
}

function escapeHtml(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function formatDurationMs(ms) {
    const safeMs = Math.max(0, Number(ms) || 0);
    if (safeMs < 1000) return `${Math.round(safeMs)}ms`;
    const totalSec = safeMs / 1000;
    if (totalSec < 60) return `${totalSec.toFixed(2)}s`;
    const mins = Math.floor(totalSec / 60);
    const remSec = (totalSec % 60).toFixed(1);
    return `${mins}m ${remSec}s`;
}

function nanoDurationToMs(durationObj) {
    if (!durationObj) return 0;
    const secs = Number(durationObj.seconds || 0);
    const nanos = Number(durationObj.nanos || 0);
    return secs * 1000 + nanos / 1e6;
}

function parseErrorAndStack(result) {
    const rawMessage = result?.exception?.message || result?.message || '';
    const rawStack = result?.exception?.stackTrace || '';

    if (rawStack) {
        return {
            errorMessage: String(rawMessage || rawStack.split(/\r?\n/)[0] || 'Unknown error').trim(),
            stackTrace: String(rawStack).trim(),
        };
    }

    const lines = String(rawMessage || '').split(/\r?\n/);
    const stackStartIdx = lines.findIndex((line) => /^\s+at\s+/.test(line));
    if (stackStartIdx > 0) {
        return {
            errorMessage: lines.slice(0, stackStartIdx).join('\n').trim(),
            stackTrace: lines.join('\n').trim(),
        };
    }

    return {
        errorMessage: String(rawMessage || 'Step failed').trim(),
        stackTrace: String(rawMessage || '').trim(),
    };
}

function buildFailedReportHtml(meta, failedScenarios, counts) {
    const hasFailures = failedScenarios.length > 0;
    const cardsHtml = hasFailures
        ? failedScenarios
            .map((item, idx) => {
                const screenshotBlock = item.screenshotBase64
                    ? `<div class="shot-wrap"><img src="data:image/png;base64,${item.screenshotBase64}" alt="Failure Screenshot ${idx + 1}" /></div>`
                    : '';
                return `
                <article class="fail-card">
                    <div class="fail-head">
                        <span class="badge-fail">FAILED #${idx + 1}</span>
                        <h2>${escapeHtml(item.name)}</h2>
                    </div>
                    <div class="meta-grid">
                        <div><strong>Folder / Feature:</strong> ${escapeHtml(item.folder)} (${escapeHtml(item.featureFile)})</div>
                        <div><strong>Failed Step:</strong> <code>${escapeHtml(item.failedStep)}</code></div>
                        <div><strong>Browser:</strong> ${escapeHtml(item.browser)}</div>
                        <div><strong>Timestamp:</strong> ${escapeHtml(item.timestamp)}</div>
                        <div class="full-span"><strong>Screenshot Path:</strong> ${item.screenshotPath ? `<code>${escapeHtml(item.screenshotPath)}</code>` : 'Not captured'}</div>
                    </div>
                    <div class="error-box">
                        <div class="box-label">Error Message</div>
                        <pre>${escapeHtml(item.errorMessage)}</pre>
                    </div>
                    <details class="stack-box" open>
                        <summary>Stack Trace</summary>
                        <pre>${escapeHtml(item.stackTrace || item.errorMessage)}</pre>
                    </details>
                    ${screenshotBlock}
                </article>`;
            })
            .join('\n')
        : `
            <div class="empty-state">
                <div class="empty-badge">ALL CLEAR</div>
                <h2>No failed test cases</h2>
                <p>All ${counts.total} executed scenario(s) completed without failures in this run (${escapeHtml(meta.runLabel)}).</p>
            </div>`;

    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>ixigo Failed Test Report - ${escapeHtml(meta.runLabel)} (${escapeHtml(meta.stamp)})</title>
<style>
  :root { --bg:#0f172a; --card:#1e293b; --muted:#94a3b8; --text:#f8fafc; --border:#334155; --red:#ef4444; --green:#22c55e; --accent:#ec5b24; }
  * { box-sizing:border-box; }
  body { margin:0; font-family:Segoe UI, Arial, sans-serif; background:var(--bg); color:var(--text); padding:24px; }
  .wrap { max-width:1100px; margin:0 auto; }
  header { background:linear-gradient(135deg,#1e293b,#0f172a); border:1px solid var(--border); border-left:6px solid var(--accent); border-radius:12px; padding:20px 24px; margin-bottom:20px; display:flex; justify-content:space-between; flex-wrap:wrap; gap:12px; align-items:center; }
  .brand { font-size:22px; font-weight:700; letter-spacing:.3px; }
  .brand span { color:var(--accent); }
  .sub { color:var(--muted); font-size:13px; margin-top:4px; }
  .pill-row { display:flex; gap:10px; flex-wrap:wrap; font-size:13px; }
  .pill { background:#0f172a; border:1px solid var(--border); padding:6px 12px; border-radius:999px; }
  .fail-card { background:var(--card); border:1px solid var(--border); border-left:5px solid var(--red); border-radius:12px; padding:18px 20px; margin-bottom:16px; }
  .fail-head { display:flex; align-items:center; gap:12px; flex-wrap:wrap; margin-bottom:12px; }
  .fail-head h2 { margin:0; font-size:17px; }
  .badge-fail { background:rgba(239,68,68,.18); color:#fca5a5; border:1px solid rgba(239,68,68,.4); font-size:11px; font-weight:700; padding:4px 10px; border-radius:999px; }
  .meta-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(260px,1fr)); gap:8px 16px; font-size:13px; color:#cbd5e1; margin-bottom:14px; }
  .full-span { grid-column:1 / -1; }
  code { background:#0f172a; padding:2px 6px; border-radius:4px; color:#e2e8f0; word-break:break-all; }
  .error-box, .stack-box { background:#0f172a; border:1px solid var(--border); border-radius:8px; padding:12px; margin-top:10px; }
  .box-label, summary { font-size:12px; font-weight:700; text-transform:uppercase; color:#fca5a5; cursor:pointer; margin-bottom:6px; }
  pre { margin:0; white-space:pre-wrap; word-break:break-word; font-size:12px; line-height:1.45; color:#f1f5f9; }
  .shot-wrap { margin-top:12px; }
  .shot-wrap img { max-width:100%; border-radius:8px; border:1px solid var(--border); }
  .empty-state { background:var(--card); border:1px solid var(--border); border-left:5px solid var(--green); border-radius:12px; padding:36px 24px; text-align:center; }
  .empty-badge { display:inline-block; background:rgba(34,197,94,.16); color:#86efac; border:1px solid rgba(34,197,94,.4); padding:4px 12px; border-radius:999px; font-size:12px; font-weight:700; margin-bottom:10px; }
  .empty-state h2 { margin:6px 0 8px; font-size:22px; }
  .empty-state p { margin:0; color:var(--muted); }
</style>
</head>
<body>
  <div class="wrap">
    <header>
      <div>
        <div class="brand"><span>ixigo</span> Automation — Failed Test Cases Report</div>
        <div class="sub">Run: ${escapeHtml(meta.runLabel)} | Timestamp: ${escapeHtml(meta.displayDateTime)} (${escapeHtml(meta.stamp)})</div>
      </div>
      <div class="pill-row">
        <span class="pill">Browser: <strong>${escapeHtml(meta.browser)}</strong></span>
        <span class="pill">Total Failed: <strong>${failedScenarios.length}</strong></span>
      </div>
    </header>
    ${cardsHtml}
  </div>
</body>
</html>`;
}

function buildCustomReportHtml(meta, scenarios, counts) {
    const total = counts.total || 0;
    const passPct = total > 0 ? ((counts.passed / total) * 100).toFixed(1) : '0.0';
    const failPct = total > 0 ? ((counts.failed / total) * 100).toFixed(1) : '0.0';
    const skipPct = total > 0 ? ((counts.skipped / total) * 100).toFixed(1) : '0.0';

    // SVG donut geometry (radius 54, circumference ~339.292)
    const r = 54;
    const c = 2 * Math.PI * r;
    const passLen = total > 0 ? (counts.passed / total) * c : 0;
    const failLen = total > 0 ? (counts.failed / total) * c : 0;
    const skipLen = total > 0 ? (counts.skipped / total) * c : 0;

    const scenarioRows = scenarios
        .map((sc, idx) => {
            const statusClass = sc.status.toLowerCase();
            const tagsHtml = sc.tags.length
                ? sc.tags.map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join(' ')
                : '<span class="muted">-</span>';
            const shotLink = sc.screenshotPath
                ? `<a class="link" href="#shot-${idx + 1}">${escapeHtml(path.basename(sc.screenshotPath))}</a>`
                : '<span class="muted">None</span>';
            const errorSnippet = sc.status === 'FAILED' && sc.errorMessage
                ? `<div class="row-err">${escapeHtml(sc.errorMessage)}</div>`
                : '';

            return `
            <tr>
              <td>${idx + 1}</td>
              <td>
                <div class="sc-name">${escapeHtml(sc.name)}</div>
                <div class="sc-loc">${escapeHtml(sc.featureFile)}</div>
                ${errorSnippet}
              </td>
              <td>${tagsHtml}</td>
              <td><span class="status-badge ${statusClass}">${escapeHtml(sc.status)}</span></td>
              <td>${escapeHtml(formatDurationMs(sc.durationMs))}</td>
              <td>${shotLink}</td>
            </tr>`;
        })
        .join('\n');

    const failureScreenshots = scenarios
        .map((sc, idx) => ({ sc, idx }))
        .filter(({ sc }) => sc.status === 'FAILED' && sc.screenshotBase64);

    const galleryHtml = failureScreenshots.length > 0
        ? failureScreenshots
            .map(({ sc, idx }) => `
            <div class="shot-card" id="shot-${idx + 1}">
              <div class="shot-title">${escapeHtml(sc.name)} <span>(${escapeHtml(sc.browser)})</span></div>
              <div class="shot-path">${escapeHtml(sc.screenshotPath || 'Embedded buffer')}</div>
              <img src="data:image/png;base64,${sc.screenshotBase64}" alt="Failure Screenshot - ${escapeHtml(sc.name)}" />
            </div>`)
            .join('\n')
        : '<p class="muted" style="margin:0;">No failure screenshots in this run.</p>';

    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>ixigo Custom Report - ${escapeHtml(meta.runLabel)} (${escapeHtml(meta.stamp)})</title>
<style>
  :root { --bg:#0b1120; --surface:#111827; --card:#1e293b; --text:#f8fafc; --muted:#94a3b8; --border:#334155; --accent:#ec5b24; --green:#22c55e; --red:#ef4444; --amber:#f59e0b; }
  * { box-sizing:border-box; }
  body { margin:0; font-family:Segoe UI, Arial, sans-serif; background:var(--bg); color:var(--text); padding:24px; }
  .container { max-width:1240px; margin:0 auto; }
  .header { background:linear-gradient(135deg,#1e293b 0%,#0f172a 100%); border:1px solid var(--border); border-top:4px solid var(--accent); border-radius:14px; padding:22px 26px; display:flex; justify-content:space-between; flex-wrap:wrap; gap:16px; align-items:center; margin-bottom:20px; }
  .logo { font-size:26px; font-weight:800; letter-spacing:-.5px; }
  .logo span { color:var(--accent); }
  .header-sub { color:var(--muted); font-size:13px; margin-top:4px; }
  .meta-pills { display:flex; flex-wrap:wrap; gap:10px; }
  .meta-pill { background:var(--surface); border:1px solid var(--border); border-radius:999px; padding:7px 14px; font-size:13px; }
  .cards { display:grid; grid-template-columns:repeat(auto-fit,minmax(170px,1fr)); gap:14px; margin-bottom:20px; }
  .card { background:var(--card); border:1px solid var(--border); border-radius:12px; padding:16px 18px; }
  .card-label { font-size:12px; color:var(--muted); text-transform:uppercase; letter-spacing:.5px; }
  .card-val { font-size:28px; font-weight:700; margin-top:6px; }
  .c-green { color:var(--green); } .c-red { color:var(--red); } .c-amber { color:var(--amber); } .c-accent { color:var(--accent); }
  .panel { background:var(--card); border:1px solid var(--border); border-radius:12px; padding:20px; margin-bottom:20px; }
  .panel h2 { margin:0 0 14px; font-size:16px; }
  .chart-grid { display:flex; flex-wrap:wrap; align-items:center; gap:28px; }
  .donut-wrap { position:relative; width:150px; height:150px; flex:0 0 150px; }
  .donut-center { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center; }
  .donut-center strong { font-size:22px; }
  .donut-center span { font-size:11px; color:var(--muted); }
  .bars { flex:1; min-width:250px; display:flex; flex-direction:column; gap:12px; }
  .bar-row { font-size:13px; }
  .bar-label { display:flex; justify-content:space-between; margin-bottom:4px; }
  .bar-track { height:10px; background:#0f172a; border-radius:999px; overflow:hidden; }
  .bar-fill { height:100%; border-radius:999px; }
  table { width:100%; border-collapse:collapse; font-size:13px; }
  th, td { text-align:left; padding:12px 10px; border-bottom:1px solid var(--border); vertical-align:top; }
  th { color:var(--muted); font-size:12px; text-transform:uppercase; letter-spacing:.4px; }
  .sc-name { font-weight:600; color:#f8fafc; }
  .sc-loc { font-size:12px; color:var(--muted); margin-top:2px; }
  .row-err { margin-top:6px; font-size:12px; color:#fca5a5; background:rgba(239,68,68,.12); padding:6px 8px; border-radius:6px; }
  .tag { display:inline-block; background:#0f172a; border:1px solid var(--border); color:#cbd5e1; font-size:11px; padding:2px 7px; border-radius:999px; margin:2px 2px 2px 0; }
  .status-badge { display:inline-block; font-size:11px; font-weight:700; padding:4px 9px; border-radius:999px; }
  .status-badge.passed { background:rgba(34,197,94,.16); color:#86efac; }
  .status-badge.failed { background:rgba(239,68,68,.18); color:#fca5a5; }
  .status-badge.skipped { background:rgba(245,158,11,.18); color:#fcd34d; }
  .link { color:#60a5fa; text-decoration:none; }
  .link:hover { text-decoration:underline; }
  .muted { color:var(--muted); }
  .gallery { display:grid; grid-template-columns:repeat(auto-fit,minmax(320px,1fr)); gap:16px; }
  .shot-card { background:#0f172a; border:1px solid var(--border); border-radius:10px; padding:12px; }
  .shot-title { font-weight:600; font-size:13px; margin-bottom:4px; }
  .shot-title span { color:var(--muted); font-weight:400; }
  .shot-path { font-size:11px; color:var(--muted); margin-bottom:8px; word-break:break-all; }
  .shot-card img { width:100%; border-radius:6px; border:1px solid var(--border); }
</style>
</head>
<body>
  <div class="container">
    <section class="header">
      <div>
        <div class="logo"><span>ixigo</span> Test Execution Dashboard</div>
        <div class="header-sub">Self-Contained Cucumber &amp; Playwright Report</div>
      </div>
      <div class="meta-pills">
        <div class="meta-pill">Run: <strong>${escapeHtml(meta.runLabel)}</strong></div>
        <div class="meta-pill">Browser: <strong>${escapeHtml(meta.browser)}</strong></div>
        <div class="meta-pill">Date / Time: <strong>${escapeHtml(meta.displayDateTime)}</strong></div>
      </div>
    </section>

    <section class="cards">
      <div class="card"><div class="card-label">Total Scenarios</div><div class="card-val">${total}</div></div>
      <div class="card"><div class="card-label">Passed</div><div class="card-val c-green">${counts.passed}</div></div>
      <div class="card"><div class="card-label">Failed</div><div class="card-val c-red">${counts.failed}</div></div>
      <div class="card"><div class="card-label">Skipped</div><div class="card-val c-amber">${counts.skipped}</div></div>
      <div class="card"><div class="card-label">Pass Rate</div><div class="card-val c-accent">${passPct}%</div></div>
      <div class="card"><div class="card-label">Duration</div><div class="card-val">${escapeHtml(formatDurationMs(meta.totalDurationMs))}</div></div>
    </section>

    <section class="panel">
      <h2>Pass / Fail Distribution</h2>
      <div class="chart-grid">
        <div class="donut-wrap">
          <svg viewBox="0 0 140 140" width="150" height="150">
            <circle cx="70" cy="70" r="${r}" fill="none" stroke="#0f172a" stroke-width="16" />
            <circle cx="70" cy="70" r="${r}" fill="none" stroke="#22c55e" stroke-width="16"
              stroke-dasharray="${passLen.toFixed(2)} ${c.toFixed(2)}" stroke-dashoffset="0" transform="rotate(-90 70 70)" />
            <circle cx="70" cy="70" r="${r}" fill="none" stroke="#ef4444" stroke-width="16"
              stroke-dasharray="${failLen.toFixed(2)} ${c.toFixed(2)}" stroke-dashoffset="${(-passLen).toFixed(2)}" transform="rotate(-90 70 70)" />
            <circle cx="70" cy="70" r="${r}" fill="none" stroke="#f59e0b" stroke-width="16"
              stroke-dasharray="${skipLen.toFixed(2)} ${c.toFixed(2)}" stroke-dashoffset="${(-(passLen + failLen)).toFixed(2)}" transform="rotate(-90 70 70)" />
          </svg>
          <div class="donut-center"><strong>${passPct}%</strong><span>PASS RATE</span></div>
        </div>
        <div class="bars">
          <div class="bar-row">
            <div class="bar-label"><span>Passed</span><span>${counts.passed} (${passPct}%)</span></div>
            <div class="bar-track"><div class="bar-fill" style="width:${passPct}%;background:#22c55e;"></div></div>
          </div>
          <div class="bar-row">
            <div class="bar-label"><span>Failed</span><span>${counts.failed} (${failPct}%)</span></div>
            <div class="bar-track"><div class="bar-fill" style="width:${failPct}%;background:#ef4444;"></div></div>
          </div>
          <div class="bar-row">
            <div class="bar-label"><span>Skipped</span><span>${counts.skipped} (${skipPct}%)</span></div>
            <div class="bar-track"><div class="bar-fill" style="width:${skipPct}%;background:#f59e0b;"></div></div>
          </div>
        </div>
      </div>
    </section>

    <section class="panel">
      <h2>Scenario Execution Details</h2>
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Scenario</th>
            <th>Tags</th>
            <th>Status</th>
            <th>Duration</th>
            <th>Screenshot</th>
          </tr>
        </thead>
        <tbody>
          ${scenarioRows || '<tr><td colspan="6" class="muted">No scenarios executed.</td></tr>'}
        </tbody>
      </table>
    </section>

    <section class="panel">
      <h2>Embedded Failure Screenshots</h2>
      <div class="gallery">${galleryHtml}</div>
    </section>
  </div>
</body>
</html>`;
}

const reportingPlugin = {
    type: 'plugin',
    coordinator(context) {
        if (context.operation !== 'runCucumber') {
            return;
        }

        const env = context.environment?.env || process.env;
        const isDryRun = process.argv.includes('--dry-run');
        if (isDryRun) {
            return;
        }

        const config = ConfigReader.getConfig();
        const resolvedBrowser = BrowserFactory.resolveBrowserType(
            env.BROWSER || config.browser,
            config.isCI
        ).browserTag;
        const reportDir = env.IXIGO_REPORT_DIR;
        const stamp = env.IXIGO_REPORT_TS;
        const allureFailedDir = path.resolve(process.cwd(), 'reports', 'allure-failed');
        const folderName = reportDir ? path.basename(reportDir) : '';
        const reportCtx = reportDir && stamp
            ? {
                reportDir,
                allureFailedDir,
                stamp,
                displayDateTime: env.IXIGO_REPORT_DISPLAY_DT || formatTimestampParts().displayDateTime,
                runLabel: env.IXIGO_RUN_LABEL || resolveRunName(),
                browserName: resolvedBrowser,
                failedReportPath: path.join(reportDir, `failed-report_${stamp}.html`),
                allureFailedReportPath: path.join(allureFailedDir, `failed-report_${folderName}.html`),
                customReportPath: path.join(reportDir, `custom-report_${stamp}.html`),
            }
            : createRunReportContext({ browser: resolvedBrowser });

        const picklesById = new Map();
        const testCasesById = new Map();
        const runsByStartedId = new Map();
        const finishedOrder = [];
        let runStartedMs = Date.now();
        let runFinishedMs = null;

        context.on('message', (envelope) => {
            if (envelope.testRunStarted) {
                runStartedMs = Date.now();
            }

            if (envelope.pickle) {
                const p = envelope.pickle;
                const stepsById = new Map();
                for (const s of p.steps || []) {
                    stepsById.set(s.id, s);
                }
                picklesById.set(p.id, {
                    id: p.id,
                    name: p.name,
                    uri: p.uri || '',
                    tags: (p.tags || []).map((t) => t.name),
                    stepsById,
                });
            }

            if (envelope.testCase) {
                const tc = envelope.testCase;
                const stepsById = new Map();
                for (const ts of tc.testSteps || []) {
                    stepsById.set(ts.id, ts);
                }
                testCasesById.set(tc.id, {
                    id: tc.id,
                    pickleId: tc.pickleId,
                    stepsById,
                });
            }

            if (envelope.testCaseStarted) {
                const tcs = envelope.testCaseStarted;
                runsByStartedId.set(tcs.id, {
                    id: tcs.id,
                    testCaseId: tcs.testCaseId,
                    startedAtIso: formatTimestampParts(new Date()).displayDateTime,
                    durationMs: 0,
                    status: 'PASSED',
                    failedStep: '',
                    errorMessage: '',
                    stackTrace: '',
                    screenshotPath: '',
                    screenshotBase64: '',
                    browser: reportCtx.browserName,
                    willBeRetried: false,
                });
            }

            if (envelope.testStepFinished) {
                const tsf = envelope.testStepFinished;
                const run = runsByStartedId.get(tsf.testCaseStartedId);
                if (!run) return;

                const stepResult = tsf.testStepResult || {};
                const status = String(stepResult.status || 'UNKNOWN').toUpperCase();
                run.durationMs += nanoDurationToMs(stepResult.duration);

                if (status === 'FAILED' && run.status !== 'FAILED') {
                    run.status = 'FAILED';
                    const tc = testCasesById.get(run.testCaseId);
                    const pickle = tc ? picklesById.get(tc.pickleId) : null;
                    const testStep = tc ? tc.stepsById.get(tsf.testStepId) : null;
                    const pickleStep = pickle && testStep?.pickleStepId
                        ? pickle.stepsById.get(testStep.pickleStepId)
                        : null;

                    run.failedStep = pickleStep
                        ? pickleStep.text
                        : (testStep?.hookId ? 'Hook execution' : 'Step');
                    const parsed = parseErrorAndStack(stepResult);
                    run.errorMessage = parsed.errorMessage;
                    run.stackTrace = parsed.stackTrace;
                } else if (
                    (status === 'UNDEFINED' || status === 'AMBIGUOUS' || status === 'PENDING' || status === 'SKIPPED') &&
                    run.status === 'PASSED'
                ) {
                    run.status = 'SKIPPED';
                }
            }

            if (envelope.attachment) {
                const att = envelope.attachment;
                const run = runsByStartedId.get(att.testCaseStartedId);
                if (!run) return;

                if (att.mediaType === 'image/png' && att.body) {
                    run.screenshotBase64 = att.contentEncoding === 'BASE64'
                        ? att.body
                        : Buffer.from(att.body).toString('base64');
                } else if (att.mediaType === 'text/plain' && att.body) {
                    const text = att.contentEncoding === 'BASE64'
                        ? Buffer.from(att.body, 'base64').toString('utf-8')
                        : String(att.body);

                    const shotMatch = /Screenshot:\s*([^\s|]+)/i.exec(text);
                    if (shotMatch) {
                        run.screenshotPath = shotMatch[1].trim();
                    }
                    const browserMatch = /Browser:\s*([^\s|]+)/i.exec(text);
                    if (browserMatch) {
                        run.browser = browserMatch[1].trim().toLowerCase();
                    }
                }
            }

            if (envelope.testCaseFinished) {
                const tcf = envelope.testCaseFinished;
                const run = runsByStartedId.get(tcf.testCaseStartedId);
                if (!run) return;
                run.willBeRetried = Boolean(tcf.willBeRetried);
                if (!run.willBeRetried) {
                    finishedOrder.push(run);
                }
            }

            if (envelope.testRunFinished) {
                runFinishedMs = Date.now();
            }
        });

        return () => {
            fs.mkdirSync(reportCtx.reportDir, { recursive: true });

            const scenarios = finishedOrder.map((run) => {
                const tc = testCasesById.get(run.testCaseId);
                const pickle = tc ? picklesById.get(tc.pickleId) : null;
                const featureFile = (pickle?.uri || '').replace(/\\/g, '/');
                const folder = featureFile ? path.posix.dirname(featureFile) : 'BDD/features';

                let screenshotBase64 = run.screenshotBase64;
                if (!screenshotBase64 && run.status === 'FAILED' && run.screenshotPath) {
                    const absShot = path.isAbsolute(run.screenshotPath)
                        ? run.screenshotPath
                        : path.resolve(process.cwd(), run.screenshotPath);
                    if (fs.existsSync(absShot)) {
                        screenshotBase64 = fs.readFileSync(absShot).toString('base64');
                    }
                }

                return {
                    name: pickle?.name || 'Scenario',
                    tags: pickle?.tags || [],
                    featureFile,
                    folder,
                    status: run.status,
                    durationMs: run.durationMs,
                    failedStep: run.failedStep,
                    errorMessage: run.errorMessage,
                    stackTrace: run.stackTrace,
                    screenshotPath: run.screenshotPath,
                    screenshotBase64,
                    browser: run.browser,
                    timestamp: run.startedAtIso,
                };
            });

            const counts = {
                total: scenarios.length,
                passed: scenarios.filter((s) => s.status === 'PASSED').length,
                failed: scenarios.filter((s) => s.status === 'FAILED').length,
                skipped: scenarios.filter((s) => s.status === 'SKIPPED').length,
            };

            const meta = {
                runLabel: reportCtx.runLabel,
                browser: reportCtx.browserName,
                stamp: reportCtx.stamp,
                displayDateTime: reportCtx.displayDateTime,
                totalDurationMs: (runFinishedMs || Date.now()) - runStartedMs,
            };

            const failedScenarios = scenarios.filter((s) => s.status === 'FAILED');
            const failedHtml = buildFailedReportHtml(meta, failedScenarios, counts);
            fs.writeFileSync(reportCtx.failedReportPath, failedHtml, 'utf-8');
            fs.mkdirSync(reportCtx.allureFailedDir, { recursive: true });
            fs.writeFileSync(reportCtx.allureFailedReportPath, failedHtml, 'utf-8');

            const customHtml = buildCustomReportHtml(meta, scenarios, counts);
            fs.writeFileSync(reportCtx.customReportPath, customHtml, 'utf-8');
        };
    },
};

module.exports = {
    ...reportingPlugin,
    formatTimestampParts,
    resolveRunName,
    createRunReportContext,
};
