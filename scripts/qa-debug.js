
const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text().slice(0, 150)); });
  page.on('pageerror', err => errors.push('PAGEERROR: ' + String(err).slice(0, 150)));
  const resp = await page.goto('https://frontier-signal-seven.vercel.app/', { timeout: 60000 });
  console.log('STATUS:', resp && resp.status());
  await page.waitForTimeout(8000);
  console.log('TITLE:', await page.title());
  console.log('BODY LEN:', (await page.evaluate(() => document.body.innerHTML.length)));
  console.log('BODY START:', (await page.evaluate(() => document.body.innerHTML.slice(0, 300))));
  console.log('ERRORS:', errors.slice(0, 5).join(' | ') || 'none');
  await browser.close();
})();
