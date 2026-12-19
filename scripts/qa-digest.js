
const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto('https://zhang6177.github.io/frontier-signal/', { timeout: 60000 });
  await page.waitForTimeout(3500);
  const stats = await page.evaluate(() => {
    const cards = document.querySelectorAll('.paper-card').length;
    const digests = document.querySelectorAll('.digest-grid').length;
    const labels = [...document.querySelectorAll('.digest-label')].map(e => e.textContent.trim());
    const labelCounts = {};
    labels.forEach(l => labelCounts[l] = (labelCounts[l]||0)+1);
    const fs = (sel) => { const el = document.querySelector(sel); return el ? getComputedStyle(el).fontSize : null; };
    return {
      cards, digests, labelCounts,
      fonts: {
        paperTitle: fs('.paper-main h3'),
        paperSummary: fs('.paper-summary'),
        paperMeta: fs('.paper-meta'),
        digestP: fs('.digest-row p'),
        sectionH2: fs('.section-heading h2'),
        nav: fs('.site-header nav a'),
      }
    };
  });
  console.log(JSON.stringify(stats, null, 2));
  await browser.close();
})();
