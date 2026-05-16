const { randomDelay } = require('./utils');

/**
 * Visits a single SHEIN product page and returns raw extracted data.
 * Update selectors if SHEIN changes markup.
 */
async function extractProductData(page, productUrl) {
  try {
    await page.goto(productUrl, { waitUntil: 'networkidle', timeout: 60000 });
    await randomDelay(800, 1800);

    // ── NAME ─────────────────────────────────────────────────────────────
    const name = await page
      .$eval('h1.product-name, h1[class*="product"], .product-title h1', (el) => el.textContent.trim())
      .catch(() => null);
    if (!name) return null;

    // ── SHEIN PRODUCT ID ─────────────────────────────────────────────────
    // URLs look like: /p/some-name-prd1234567890.html
    const skuMatch = productUrl.match(/prd(\d+)/i);
    const source_sku = skuMatch ? skuMatch[1] : null;
    if (!source_sku) return null;

    // ── SALE PRICE ───────────────────────────────────────────────────────
    const priceText = await page
      .$eval(
        '.product-price .normal-price-ctn, [class*="price"] .price, .product-price',
        (el) => el.textContent.trim()
      )
      .catch(() => '0');
    const discountedPrice = parseFloat(priceText.replace(/[^0-9.]/g, '')) || 0;

    // ── ORIGINAL PRICE (MRP) ─────────────────────────────────────────────
    const mrpText = await page
      .$eval('.product-price .del-price, [class*="del-price"], s.original-price', (el) =>
        el.textContent.trim()
      )
      .catch(() => priceText);
    const basePrice = parseFloat(mrpText.replace(/[^0-9.]/g, '')) || discountedPrice;

    // ── DESCRIPTION ──────────────────────────────────────────────────────
    const description = await page
      .$eval(
        '.product-description, .goods-desc, [class*="product-desc"]',
        (el) => el.innerHTML.trim()
      )
      .catch(() => '');

    // ── IMAGES (raw CDN URLs) ────────────────────────────────────────────
    const imageUrls = await page
      .$$eval(
        '.product-image img, .product-media img, [class*="goods-img"] img',
        (imgs) =>
          imgs
            .map((img) => img.src || img.dataset.src || img.dataset.lazySrc)
            .filter(Boolean)
            .slice(0, 6)
      )
      .catch(() => []);

    // ── SIZES ────────────────────────────────────────────────────────────
    const sizesRaw = await page
      .$$eval('.size-item, [class*="size"] span, .product-size-list li', (els) =>
        els.map((el) => el.textContent.trim()).filter(Boolean)
      )
      .catch(() => []);

    // ── COLORS ───────────────────────────────────────────────────────────
    const colorsRaw = await page
      .$$eval(
        '.color-item[title], .product-color-list li[title], [class*="color-item"]',
        (els) => els.map((el) => el.getAttribute('title') || el.textContent.trim()).filter(Boolean)
      )
      .catch(() => []);

    // ── RATING ───────────────────────────────────────────────────────────
    const ratingText = await page
      .$eval('.rating-num, [class*="rating"] .score', (el) => el.textContent.trim())
      .catch(() => null);
    const averageRating = ratingText ? parseFloat(ratingText) : null;

    // ── REVIEW COUNT ─────────────────────────────────────────────────────
    const reviewCountText = await page
      .$eval('.review-count, [class*="review"] .count', (el) => el.textContent.trim())
      .catch(() => '0');
    const reviewCount = parseInt(reviewCountText.replace(/\D/g, ''), 10) || 0;

    return {
      source_sku,
      source_url: productUrl,
      name,
      basePrice,
      discountedPrice,
      description,
      imageUrls,
      sizesRaw,
      colorsRaw,
      averageRating,
      reviewCount,
    };
  } catch (err) {
    return null;
  }
}

module.exports = { extractProductData };
