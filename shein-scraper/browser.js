const { chromium } = require('playwright-extra');
const stealth = require('puppeteer-extra-plugin-stealth')();
chromium.use(stealth);

async function launchBrowser() {
  const browser = await chromium.launch({
    headless: true,
    ignoreDefaultArgs: ['--enable-automation'],
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-blink-features=AutomationControlled',
      '--use-fake-ui-for-media-stream',
      '--use-fake-device-for-media-stream',
      '--disable-web-security',
      '--disable-features=IsolateOrigins,site-per-process',
    ],
  });

  const context = await browser.newContext({
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Safari/537.36',
    viewport: { width: 1366, height: 768 },
    locale: 'en-IN',
    extraHTTPHeaders: { 'Accept-Language': 'en-IN,en;q=0.9' },
  });

  // Block fonts, analytics, ads — speeds up scraping significantly
  await context.route('**/*.{woff,woff2,ttf,otf}', (r) => r.abort());
  await context.route('**/analytics**',             (r) => r.abort());
  await context.route('**/gtm**',                   (r) => r.abort());
  await context.route('**/google-analytics**',      (r) => r.abort());
  await context.route('**/facebook**',              (r) => r.abort());

  return { browser, context };
}

module.exports = { launchBrowser };
