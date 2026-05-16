require('dotenv').config();
const pLimit = require('p-limit');
const { launchBrowser } = require('./browser');
const { scrapeProductURLsFromCategory } = require('./scrape');
const { extractProductData } = require('./extract');
const { transformProduct } = require('./transform');
const { uploadAllProductImages } = require('./images');
const { insertProduct, pool } = require('./db');
const categories = require('./categories');
const { randomDelay, log, print } = require('./utils');

const LIMIT = pLimit(parseInt(process.env.MAX_CONCURRENT_PAGES, 10) || 2);
const PER_CAT = parseInt(process.env.PRODUCTS_PER_CATEGORY, 10) || 50;

async function run() {
  const { browser, context } = await launchBrowser();

  let totalInserted = 0;
  let totalSkipped = 0;
  let totalFailed = 0;

  for (const categoryMeta of categories) {
    print('info', `\nCategory: ${categoryMeta.categoryName}`);

    // ── Step 1: Collect product page URLs from listing page ────────────
    const listPage = await context.newPage();
    let productUrls = [];

    try {
      productUrls = await scrapeProductURLsFromCategory(listPage, categoryMeta.url, PER_CAT);
      print('info', `   Found ${productUrls.length} products`);
    } catch (err) {
      print('err', `   Category listing failed: ${err.message}`);
      await log({ event: 'category_fail', cat: categoryMeta.categoryName, error: err.message });
      await listPage.close();
      continue;
    }
    await listPage.close();

    // ── Step 2: Process each product ───────────────────────────────────
    await Promise.all(
      productUrls.map((url) =>
        LIMIT(async () => {
          const page = await context.newPage();
          try {
            await randomDelay(
              parseInt(process.env.MIN_DELAY_MS, 10) || 1500,
              parseInt(process.env.MAX_DELAY_MS, 10) || 4000
            );

            print('info', `   Processing: ${url}`);
            const raw = await extractProductData(page, url);
            if (!raw) {
              print('err', `   Extraction failed for ${url}`);
              totalFailed++;
              return;
            }

            // 2b. Upload images to Cloudinary
            const cloudinaryImages = await uploadAllProductImages(raw.imageUrls, raw.source_sku);
            if (cloudinaryImages.length === 0) {
              print('err', `   No images uploaded for ${raw.source_sku} — skipping`);
              totalFailed++;
              return;
            }

            // 2c. Transform raw data → Prisma-shaped object
            const product = transformProduct(raw, categoryMeta, cloudinaryImages);

            // 2d. Insert into DB (with variants + images, category upsert)
            const { inserted, productId } = await insertProduct(product);

            if (inserted) {
              totalInserted++;
              print('ok', `   [${totalInserted}] ${product.name} -> DB id ${productId}`);
              await log({
                event: 'inserted',
                id: productId,
                sku: raw.source_sku,
                name: product.name,
              });
            } else {
              totalSkipped++;
              print('skip', `   Duplicate: ${raw.source_sku} (${product.slug})`);
            }
          } catch (err) {
            totalFailed++;
            print('err', `   Failed: ${url} — ${err.message}`);
            await log({ event: 'product_fail', url, error: err.message });
          } finally {
            await page.close();
          }
        })
      )
    );

    print('info', `   Done. Cooling down...`);
    await randomDelay(5000, 9000);
  }

  await browser.close();
  await pool.end();

  console.log('\n==========================================');
  console.log(`Inserted : ${totalInserted}`);
  console.log(`Skipped  : ${totalSkipped}`);
  console.log(`Failed   : ${totalFailed}`);
  console.log(`Log      : ./scrape_log.json`);
  console.log('==========================================\n');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
