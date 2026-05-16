const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Safari/537.36'
  });
  const page = await context.newPage();
  
  console.log('Navigating...');
  await page.goto('https://www.sheinindia.in/shein-shein-ruffle-sleeve-empire-waist-mini-denim-shift-dress/p/443397662_darkblue', { waitUntil: 'load' });
  await page.waitForTimeout(5000);
  
  console.log('Extracting data...');
  const data = await page.evaluate(() => {
    return {
      title: document.querySelector('h1')?.textContent.trim(),
      htmlLength: document.body.innerHTML.length
    };
  });
  console.log('Data:', data);
  
  await browser.close();
})();
