
const { chromium } = require('playwright');
const fs = require('fs');

const PROPS = ['fontSize','fontWeight','fontFamily','lineHeight','letterSpacing','color',
  'backgroundColor','backgroundImage','padding','margin','width','height','maxWidth','minHeight',
  'display','gridTemplateColumns','gap','borderRadius','border','boxShadow','textTransform'];

async function extract(page, url, tag) {
  await page.goto(url, { timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(tag === 'orig' ? 9000 : 3000);
  return await page.evaluate((PROPS) => {
    const selectors = ['body','.top-strip','.site-header','.brand','.brand-mark','nav','nav a',
      '.hero','.hero h1','.hero h1 em','.eyebrow','.live-dot','.primary-button','.secondary-button',
      '.hero-brief','.hero-queue','.queue-heading','.queue-paper','.daily-brief','.section-heading h2',
      '.section-index','.radar-status-grid','.radar-status-grid > div','.radar-status-grid strong',
      '.sync-status','.change-strip','.research-signal-details','.trend-chart','.trend-insight',
      '.trend-insight h3','.paper-section','.search-box','.topic-tabs','.topic-tabs button',
      '.paper-card','.paper-rank','.paper-main h3','.paper-meta','.paper-summary',
      '.progressive-tabs','.progressive-tabs button.active','footer'];
    const out = {};
    for (const sel of selectors) {
      const el = document.querySelector(sel);
      if (!el) { out[sel] = null; continue; }
      const cs = getComputedStyle(el);
      const styles = {};
      for (const p of PROPS) { const v = cs[p]; if (v) styles[p] = v; }
      out[sel] = styles;
    }
    // Also capture section order
    out.__sectionOrder = [...document.querySelectorAll('main > *')].map(e =>
      (e.className || e.tagName).toString().split(' ')[0]);
    return out;
  }, PROPS);
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const orig = await extract(page, 'https://frontier-signal-seven.vercel.app/', 'orig');
  const clone = await extract(page, 'http://localhost:8123/frontier-signal/', 'clone');
  await browser.close();

  // Diff
  const diffs = [];
  const keys = new Set([...Object.keys(orig), ...Object.keys(clone)]);
  let same = 0, diff = 0, missing = 0;
  for (const k of keys) {
    if (k === '__sectionOrder') continue;
    const o = orig[k], c = clone[k];
    if (!o && !c) continue;
    if (!o || !c) { diffs.push(`[MISSING] ${k}: orig=${!!o} clone=${!!c}`); missing++; continue; }
    for (const p of PROPS) {
      const ov = o[p], cv = c[p];
      if (ov !== cv) {
        // Ignore font-family stack differences (system fonts vary)
        if (p === 'fontFamily') continue;
        // Ignore background-image noise from screenshots
        diffs.push(`${k}.${p}: orig="${ov}" clone="${cv}"`);
        diff++;
      } else same++;
    }
  }
  console.log('SECTION ORDER orig:', JSON.stringify(orig.__sectionOrder));
  console.log('SECTION ORDER clone:', JSON.stringify(clone.__sectionOrder));
  console.log(`\nMATCHED: ${same} props | DIFFS: ${diff} | MISSING SELECTORS: ${missing}`);
  console.log('\nDIFFS (first 60):');
  console.log(diffs.slice(0, 60).join('\n'));
})();
