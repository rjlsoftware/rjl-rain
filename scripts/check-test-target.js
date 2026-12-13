/*
 * check-test-target.js - refuses to run the browser suite against anything but localhost.
 *
 * Wired as `pretest` (so `npm test` stops before Playwright loads) and as Playwright
 * `globalSetup` (so a direct `npx playwright test` is guarded too). There is no live
 * override (RJ, 11-30-2026); check production with /rjl:verify-prod.
 */
'use strict';

const { DEV_URL, PROJECT_NAME } = require('./dev-port.js');

const LOOPBACK = new Set(['localhost', '127.0.0.1', '::1', '0.0.0.0', '[::1]']);

function checkTestTarget() {
    const url = process.env.BASE_URL || process.env.PLAYWRIGHT_BASE_URL || DEV_URL;
    let host;
    try {
        host = new URL(url).hostname;
    } catch {
        fail(url, `"${url}" is not a valid URL.`);
    }
    if (!LOOPBACK.has(host)) {
        fail(url, `Refusing to run tests against the non-loopback host "${host}".`);
    }
    return url;
}

function fail(url, reason) {
    console.error(`
[check-test-target] BLOCKED
  Project:  ${PROJECT_NAME}
  Detected: ${url}
  Reason:   ${reason}

  Run the suite locally:         npm test   (Playwright starts scripts/serve.js itself)
  There is no live override. Check production with /rjl:verify-prod.
`);
    process.exit(1);
}

module.exports = function globalSetup() { checkTestTarget(); };
module.exports.checkTestTarget = checkTestTarget;

if (require.main === module) {
    console.log(`[check-test-target] OK - ${checkTestTarget()} (${PROJECT_NAME})`);
}
