/**
 * Layout overflow, clipping, and glass-opacity check for VIDHI-AI.
 *
 * Usage:
 *   1. With Playwright installed:
 *      node scripts/check-layout.js [url]
 *      (defaults to http://localhost:5173)
 *   2. In a browser DevTools console (evaluates the current viewport):
 *      Copy-paste `auditCurrentViewport()` into the console.
 */

const TARGET_WIDTHS = [360, 375, 390, 768, 1024, 1280, 1440];

function auditCurrentViewport() {
  const vw = window.innerWidth;
  const overflowing = [];
  const clipped = [];

  const isVisible = (el) => {
    const style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden' || parseFloat(style.opacity) === 0) {
      return false;
    }
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  };

  document.querySelectorAll('body *').forEach((el) => {
    if (!isVisible(el)) return;
    const rect = el.getBoundingClientRect();
    if (rect.right > vw + 0.5 || rect.left < -0.5) {
      overflowing.push({
        tag: el.tagName.toLowerCase(),
        id: el.id || null,
        className: typeof el.className === 'string' ? el.className.slice(0, 80) : '',
        left: Math.round(rect.left * 100) / 100,
        right: Math.round(rect.right * 100) / 100,
        innerWidth: vw,
      });
    }
  });

  document.querySelectorAll('header nav a, header nav button, header button, header a').forEach((el) => {
    if (!isVisible(el)) return;
    if (el.scrollWidth > el.clientWidth + 1) {
      clipped.push({
        tag: el.tagName.toLowerCase(),
        text: (el.textContent || '').trim().slice(0, 40),
        scrollWidth: el.scrollWidth,
        clientWidth: el.clientWidth,
      });
    }
  });

  const dropdownChecks = [];
  document.querySelectorAll('[role="menu"]').forEach((menu) => {
    if (!isVisible(menu)) return;
    const style = window.getComputedStyle(menu);
    const bgMatch = style.backgroundColor.match(/rgba?\([^)]+,\s*([0-9.]+)\)/);
    const alpha = bgMatch ? parseFloat(bgMatch[1]) : 1;
    const zIndex = parseInt(style.zIndex, 10) || 0;
    dropdownChecks.push({
      alpha,
      alphaOk: alpha >= 0.94,
      zIndex,
      zIndexOk: zIndex >= 60,
    });
  });

  return {
    width: vw,
    horizontalScroll: document.documentElement.scrollWidth > vw,
    overflowCount: overflowing.length,
    overflowing,
    clippedCount: clipped.length,
    clipped,
    dropdownChecks,
  };
}

async function runWithPlaywright(url) {
  let playwright;
  try {
    playwright = require('playwright');
  } catch {
    console.error(
      'Playwright is not installed in this environment. Run `npm i -D playwright` or paste `auditCurrentViewport()` into browser DevTools.'
    );
    process.exitCode = 2;
    return;
  }

  const browser = await playwright.chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();
  const results = [];

  try {
    await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
    for (const width of TARGET_WIDTHS) {
      await page.setViewportSize({ width, height: 844 });
      await page.waitForTimeout(150);

      // Open the Statutory Codes dropdown on desktop widths to verify alpha and z-index
      if (width >= 1024) {
        const trigger = page.locator('header button:has-text("Statutory Codes")').first();
        if (await trigger.isVisible()) {
          await trigger.click();
          await page.waitForTimeout(200);
        }
      }

      const report = await page.evaluate(auditCurrentViewport);
      results.push(report);
    }
  } finally {
    await browser.close();
  }

  console.log(JSON.stringify(results, null, 2));
  const hasFailures = results.some(
    (r) =>
      r.horizontalScroll ||
      r.overflowCount > 0 ||
      r.clippedCount > 0 ||
      r.dropdownChecks.some((d) => !d.alphaOk || !d.zIndexOk)
  );
  if (hasFailures) {
    process.exitCode = 1;
  }
}

if (typeof module !== 'undefined' && require.main === module) {
  const targetUrl = process.argv[2] || 'http://localhost:5173';
  runWithPlaywright(targetUrl);
}
