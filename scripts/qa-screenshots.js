
const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

  // Original site
  await page.goto('https://frontier-signal-seven.vercel.app/', { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(3000);
  await page.screenshot({ path: '/tmp/qa-original-desktop.png', fullPage: true });

  // Clone
  await page.goto('http://localhost:8123/frontier-signal/', { waitUntil: 'networkidle', timeout: 30000 }).catch(() => {});
  await page.waitForTimeout(1500);
  await page.screenshot({ path: '/tmp/qa-clone-desktop.png', fullPage: true });

  // Mobile comparison
  const mpage = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await mpage.goto('https://frontier-signal-seven.vercel.app/', { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
  await mpage.waitForTimeout(3000);
  await mpage.screenshot({ path: '/tmp/qa-original-mobile.png', fullPage: true });
  await mpage.goto('http://localhost:8123/frontier-signal/', { waitUntil: 'networkidle', timeout: 30000 }).catch(() => {});
  await mpage.waitForTimeout(1500);
  await mpage.screenshot({ path: '/tmp/qa-clone-mobile.png', fullPage: true });

  await browser.close();
  console.log('screenshots done');
})();
