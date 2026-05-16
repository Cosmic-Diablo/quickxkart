const { randomDelay } = require('./utils');

/**
 * Visits a SHEIN category URL, scrolls to trigger lazy-loading,
 * and collects all product detail page URLs.
 *
 * Returns an array of URL strings, capped at maxProducts.
 */
async function scrapeProductURLsFromCategory(page, categoryUrl, maxProducts = 50) {
  await page.goto(categoryUrl, { waitUntil: 'load', timeout: 60000 });
  // Wait a bit for JS to render
  await randomDelay(3000, 5000);

  const productUrls = new Set();
  let stalled = 0;
  let prevCount = 0;

  while (productUrls.size < maxProducts && stalled < 5) {
    // Scroll down to trigger lazy-loaded product cards
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await randomDelay(2000, 3500);

    // More specific selector based on observation
    const links = await page.$$eval(
      'a.rilrtl-products-list__link, a[href*="/p/"]',
      (anchors) => anchors.map((a) => a.href)
    );
    links.forEach((l) => {
        if (l.includes('/p/')) productUrls.add(l);
    });

    if (productUrls.size === prevCount) {
      stalled++;
    } else {
      stalled = 0;
    }
    prevCount = productUrls.size;

    // Click "Load More" / "Show More" if present
    const btn = await page.$('button:has-text("Load More"), button:has-text("Show More"), .load-more');
    if (btn) {
      await btn.click().catch(() => {});
      await randomDelay(2000, 4000);
    }
  }

  return [...productUrls].slice(0, maxProducts);
}

module.exports = { scrapeProductURLsFromCategory };
