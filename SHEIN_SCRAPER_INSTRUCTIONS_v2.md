# SHEIN India — Product Scraper & Uploader Instructions
### For: Claude Opus 4.6 Agent
### Target: sheinindia.in → QuickXKart (Node.js + Express + PostgreSQL/MySQL)
### Goal: Scrape and upload **minimum 500 products** | Women's & Men's Clothing

---

## ⚠️ CRITICAL RULES BEFORE YOU START

1. **Read this entire file before writing a single line of code.**
2. **SHEIN India is a JavaScript SPA.** You MUST use Playwright (headless Chromium). Raw HTTP fetches return empty shells.
3. **Images go to Cloudinary** — not local disk. Upload each image via the Cloudinary Node SDK and store the returned URL.
4. **Every product maps to your exact schema** — `variants[]`, `images[]`, GST rate logic, and SKU format are all specified precisely below.
5. **No duplicates.** Before inserting, check by `source_sku` (SHEIN's product ID).
6. **Random delays** (1.5–4s) between every page visit. Never hammer the server.
7. **Log everything** to `scrape_log.json` — successes, skips, and errors.

---

## 1. ENVIRONMENT SETUP

### 1.1 Required NPM Packages

```bash
npm install playwright axios cloudinary slugify dotenv fs-extra chalk p-limit pg
npx playwright install chromium
```

| Package | Purpose |
|---|---|
| `playwright` | Headless Chromium to render SHEIN's JS pages |
| `axios` | Fetch image buffers for Cloudinary upload |
| `cloudinary` | Upload images and get permanent CDN URLs |
| `pg` | PostgreSQL client (`mysql2` if using MySQL) |
| `slugify` | Generate URL-safe slugs from product names |
| `p-limit` | Control max concurrent Playwright pages |
| `dotenv` | Load secrets from `.env` |
| `fs-extra` | File system helpers for logging |
| `chalk` | Colored terminal output |

### 1.2 Project File Structure

```
shein-scraper/
├── .env
├── scraper.js          ← main entry point / orchestrator
├── browser.js          ← Playwright launch + context setup
├── scrape.js           ← listing page → collect product URLs
├── extract.js          ← product page → extract raw data
├── transform.js        ← raw SHEIN data → your exact schema shape
├── images.js           ← download image buffer → upload to Cloudinary
├── db.js               ← PostgreSQL insert logic
├── categories.js       ← all category URLs with metadata
├── colorMap.js         ← color name → hex code lookup table
├── utils.js            ← delay, logger, slug helpers
└── scrape_log.json     ← auto-generated run log
```

### 1.3 `.env` File

```env
# ── PostgreSQL ─────────────────────────────────────────────
DB_HOST=localhost
DB_PORT=5432
DB_NAME=your_db_name
DB_USER=your_db_user
DB_PASS=your_db_password

# ── Cloudinary ─────────────────────────────────────────────
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
CLOUDINARY_FOLDER=products/shein   # folder inside your Cloudinary account

# ── Scraper Config ─────────────────────────────────────────
MIN_DELAY_MS=1500
MAX_DELAY_MS=4000
MAX_CONCURRENT_PAGES=2
PRODUCTS_PER_CATEGORY=50
```

---

## 2. CATEGORY URLS

### `categories.js`

```js
// Each entry maps to a SHEIN India listing page.
// gender: matches your schema enum — 'FEMALE' or 'MALE'
// categorySlug: matches your category.slug field

module.exports = [
  // ── WOMEN ────────────────────────────────────────────────────────────────
  { gender: 'FEMALE', categoryName: "Women's Dresses",    categorySlug: 'women-dresses',     subcategory: 'Dresses',    skuCode: 'WD',  url: 'https://www.sheinindia.in/s/dresses-105435'       },
  { gender: 'FEMALE', categoryName: "Women's Tops",       categorySlug: 'women-tops',         subcategory: 'Tops',       skuCode: 'WT',  url: 'https://www.sheinindia.in/s/tops-165585'          },
  { gender: 'FEMALE', categoryName: "Women's T-Shirts",   categorySlug: 'women-tshirts',      subcategory: 'T-Shirts',   skuCode: 'WTS', url: 'https://www.sheinindia.in/s/t-shirts-165586'      },
  { gender: 'FEMALE', categoryName: "Women's Shirts",     categorySlug: 'women-shirts',       subcategory: 'Shirts',     skuCode: 'WS',  url: 'https://www.sheinindia.in/s/shirts-165583'        },
  { gender: 'FEMALE', categoryName: "Women's Jeans",      categorySlug: 'women-jeans',        subcategory: 'Jeans',      skuCode: 'WJ',  url: 'https://www.sheinindia.in/s/jeans-165568'         },
  { gender: 'FEMALE', categoryName: "Women's Shorts",     categorySlug: 'women-shorts',       subcategory: 'Shorts',     skuCode: 'WSH', url: 'https://www.sheinindia.in/s/shorts-165579'        },
  { gender: 'FEMALE', categoryName: "Women's Skirts",     categorySlug: 'women-skirts',       subcategory: 'Skirts',     skuCode: 'WSK', url: 'https://www.sheinindia.in/s/skirts-165580'        },
  { gender: 'FEMALE', categoryName: "Women's Trousers",   categorySlug: 'women-trousers',     subcategory: 'Trousers',   skuCode: 'WTR', url: 'https://www.sheinindia.in/s/trousers-165582'      },
  { gender: 'FEMALE', categoryName: "Women's Co-ord Sets",categorySlug: 'women-coord-sets',   subcategory: 'Co-ord Sets',skuCode: 'WCS', url: 'https://www.sheinindia.in/s/co-ord-sets-165588'   },
  { gender: 'FEMALE', categoryName: "Women's Hoodies",    categorySlug: 'women-hoodies',      subcategory: 'Hoodies',    skuCode: 'WH',  url: 'https://www.sheinindia.in/s/hoodies-165561'       },
  { gender: 'FEMALE', categoryName: "Women's Jackets",    categorySlug: 'women-jackets',      subcategory: 'Jackets',    skuCode: 'WJK', url: 'https://www.sheinindia.in/s/jackets-165562'       },
  { gender: 'FEMALE', categoryName: "Women's Sweaters",   categorySlug: 'women-sweaters',     subcategory: 'Sweaters',   skuCode: 'WW',  url: 'https://www.sheinindia.in/s/sweaters-165564'      },
  { gender: 'FEMALE', categoryName: "Women's Activewear", categorySlug: 'women-activewear',   subcategory: 'Activewear', skuCode: 'WAC', url: 'https://www.sheinindia.in/s/activewear-103236'    },
  { gender: 'FEMALE', categoryName: "Women's Maxi Dresses",categorySlug:'women-maxi-dresses', subcategory: 'Maxi Dresses',skuCode:'WMD', url: 'https://www.sheinindia.in/s/maxi-dresses-165595' },
  { gender: 'FEMALE', categoryName: "Women's Swimwear",   categorySlug: 'women-swimwear',     subcategory: 'Swimwear',   skuCode: 'WSW', url: 'https://www.sheinindia.in/s/swimwear-165566'      },

  // ── MEN ──────────────────────────────────────────────────────────────────
  { gender: 'MALE',   categoryName: "Men's T-Shirts",     categorySlug: 'men-tshirts',        subcategory: 'T-Shirts',   skuCode: 'MTS', url: 'https://www.sheinindia.in/s/tshirts-103304'       },
  { gender: 'MALE',   categoryName: "Men's Shirts",       categorySlug: 'men-shirts',         subcategory: 'Shirts',     skuCode: 'MS',  url: 'https://www.sheinindia.in/s/shirts-103308'        },
  { gender: 'MALE',   categoryName: "Men's Jeans",        categorySlug: 'men-jeans',          subcategory: 'Jeans',      skuCode: 'MJ',  url: 'https://www.sheinindia.in/s/denimjeans-117386'    },
  { gender: 'MALE',   categoryName: "Men's Cargo Pants",  categorySlug: 'men-cargo-pants',    subcategory: 'Cargo Pants',skuCode: 'MCP', url: 'https://www.sheinindia.in/s/cargopants-116768'    },
  { gender: 'MALE',   categoryName: "Men's Trousers",     categorySlug: 'men-trousers',       subcategory: 'Trousers',   skuCode: 'MTR', url: 'https://www.sheinindia.in/s/trouser&pants-117393' },
  { gender: 'MALE',   categoryName: "Men's Shorts",       categorySlug: 'men-shorts',         subcategory: 'Shorts',     skuCode: 'MSH', url: 'https://www.sheinindia.in/s/shorts-103307'        },
  { gender: 'MALE',   categoryName: "Men's Co-ord Sets",  categorySlug: 'men-coord-sets',     subcategory: 'Co-ord Sets',skuCode: 'MCS', url: 'https://www.sheinindia.in/s/co-ordsets-116747'    },
  { gender: 'MALE',   categoryName: "Men's Hoodies",      categorySlug: 'men-hoodies',        subcategory: 'Hoodies',    skuCode: 'MH',  url: 'https://www.sheinindia.in/s/hoodedsweatshirt-116759'},
  { gender: 'MALE',   categoryName: "Men's Jackets",      categorySlug: 'men-jackets',        subcategory: 'Jackets',    skuCode: 'MJK', url: 'https://www.sheinindia.in/s/jackets-116746'       },
  { gender: 'MALE',   categoryName: "Men's Sweatshirts",  categorySlug: 'men-sweatshirts',    subcategory: 'Sweatshirts',skuCode: 'MSW', url: 'https://www.sheinindia.in/s/sweatshirts-157164'   },
  { gender: 'MALE',   categoryName: "Men's Activewear",   categorySlug: 'men-activewear',     subcategory: 'Activewear', skuCode: 'MAC', url: 'https://www.sheinindia.in/s/activewear-103388'    },
  { gender: 'MALE',   categoryName: "Men's Tracksuits",   categorySlug: 'men-tracksuits',     subcategory: 'Tracksuits', skuCode: 'MTK', url: 'https://www.sheinindia.in/s/tracksuits-116743'    },
];
```

---

## 3. COLOR NAME → HEX MAP

### `colorMap.js`

SHEIN provides color names (e.g. "Midnight Blue"). Your schema needs `colorHex`. Use this map.
If a color isn't found, fall back to `#000000` and log a warning.

```js
module.exports = {
  // Neutrals
  'black':          '#000000',
  'white':          '#FFFFFF',
  'off white':      '#FAF9F6',
  'ivory':          '#FFFFF0',
  'cream':          '#FFFDD0',
  'beige':          '#F5F5DC',
  'nude':           '#E3C9A8',
  'khaki':          '#C3B091',
  'grey':           '#808080',
  'gray':           '#808080',
  'light grey':     '#D3D3D3',
  'charcoal':       '#36454F',
  'silver':         '#C0C0C0',

  // Browns
  'brown':          '#964B00',
  'coffee':         '#6F4E37',
  'camel':          '#C19A6B',
  'tan':            '#D2B48C',
  'chocolate':      '#7B3F00',

  // Reds & Pinks
  'red':            '#FF0000',
  'dark red':       '#8B0000',
  'burgundy':       '#800020',
  'wine':           '#722F37',
  'maroon':         '#800000',
  'rust':           '#B7410E',
  'coral':          '#FF7F50',
  'orange':         '#FFA500',
  'peach':          '#FFCBA4',
  'pink':           '#FFC0CB',
  'hot pink':       '#FF69B4',
  'fuchsia':        '#FF00FF',
  'rose':           '#FF007F',
  'blush':          '#DE5D83',
  'dusty pink':     '#D4A0A0',
  'baby pink':      '#F4C2C2',

  // Blues
  'blue':           '#0000FF',
  'navy':           '#000080',
  'navy blue':      '#000080',
  'midnight blue':  '#191970',
  'royal blue':     '#4169E1',
  'sky blue':       '#87CEEB',
  'baby blue':      '#89CFF0',
  'light blue':     '#ADD8E6',
  'cobalt blue':    '#0047AB',
  'denim blue':     '#1560BD',
  'teal':           '#008080',
  'turquoise':      '#40E0D0',
  'aqua':           '#00FFFF',
  'cyan':           '#00FFFF',
  'powder blue':    '#B0E0E6',

  // Greens
  'green':          '#008000',
  'dark green':     '#006400',
  'olive':          '#808000',
  'olive green':    '#6B8E23',
  'mint':           '#98FF98',
  'mint green':     '#98FF98',
  'sage':           '#BCB88A',
  'forest green':   '#228B22',
  'lime':           '#00FF00',
  'emerald':        '#50C878',
  'army green':     '#4B5320',
  'bottle green':   '#006A4E',

  // Purples & Violets
  'purple':         '#800080',
  'violet':         '#EE82EE',
  'lavender':       '#E6E6FA',
  'lilac':          '#C8A2C8',
  'mauve':          '#E0B0FF',
  'plum':           '#8E4585',
  'indigo':         '#4B0082',
  'grape':          '#6F2DA8',

  // Yellows & Golds
  'yellow':         '#FFFF00',
  'mustard':        '#FFDB58',
  'mustard yellow': '#FFDB58',
  'gold':           '#FFD700',
  'lemon':          '#FFF44F',
  'butter':         '#FFFAA0',

  // Multicolor / Special
  'multicolor':     '#MULTICOLOR',
  'multi':          '#MULTICOLOR',
  'printed':        '#PRINTED',
  'floral':         '#FLORAL',
  'leopard':        '#C19A6B',
  'zebra':          '#FFFFFF',
  'camouflage':     '#78866B',
  'tie dye':        '#TIEDYE',
  'denim':          '#1560BD',
};

/**
 * Given a color name string from SHEIN, return the best hex match.
 * Case-insensitive. Falls back to #000000 if unknown.
 */
function getColorHex(colorName) {
  if (!colorName) return '#000000';
  const key = colorName.toLowerCase().trim();
  return module.exports[key] || '#000000';
}

module.exports.getColorHex = getColorHex;
```

---

## 4. BROWSER SETUP

### `browser.js`

```js
const { chromium } = require('playwright');

async function launchBrowser() {
  const browser = await chromium.launch({
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-blink-features=AutomationControlled',
    ],
  });

  const context = await browser.newContext({
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 ' +
      '(KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    viewport: { width: 1366, height: 768 },
    locale: 'en-IN',
    extraHTTPHeaders: { 'Accept-Language': 'en-IN,en;q=0.9' },
  });

  // Block fonts, analytics, ads — speeds up scraping significantly
  await context.route('**/*.{woff,woff2,ttf,otf}', r => r.abort());
  await context.route('**/analytics**',             r => r.abort());
  await context.route('**/gtm**',                   r => r.abort());
  await context.route('**/google-analytics**',      r => r.abort());
  await context.route('**/facebook**',              r => r.abort());

  return { browser, context };
}

module.exports = { launchBrowser };
```

---

## 5. LISTING PAGE SCRAPER

### `scrape.js`

```js
const { randomDelay } = require('./utils');

/**
 * Visits a SHEIN category URL, scrolls to trigger lazy-loading,
 * and collects all product detail page URLs.
 *
 * Returns an array of URL strings, capped at maxProducts.
 */
async function scrapeProductURLsFromCategory(page, categoryUrl, maxProducts = 50) {
  await page.goto(categoryUrl, { waitUntil: 'networkidle', timeout: 60000 });

  const productUrls = new Set();
  let stalled = 0;
  let prevCount = 0;

  while (productUrls.size < maxProducts && stalled < 5) {
    // Scroll down to trigger lazy-loaded product cards
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await randomDelay(2000, 3500);

    // ⚠️  SHEIN product URLs contain /p/ — update selector if it changes
    const links = await page.$$eval(
      'a[href*="/p/"]',
      anchors => anchors.map(a => a.href)
    );
    links.forEach(l => productUrls.add(l));

    if (productUrls.size === prevCount) {
      stalled++;
    } else {
      stalled = 0;
    }
    prevCount = productUrls.size;

    // Click "Load More" / "Show More" if present
    const btn = await page.$('button:has-text("Load More"), button:has-text("Show More")');
    if (btn) {
      await btn.click().catch(() => {});
      await randomDelay(1500, 2500);
    }
  }

  return [...productUrls].slice(0, maxProducts);
}

module.exports = { scrapeProductURLsFromCategory };
```

---

## 6. PRODUCT DATA EXTRACTOR

### `extract.js`

Visits a single SHEIN product page and returns raw extracted data.
All selectors are documented so you can update them if SHEIN changes markup.

```js
const { randomDelay } = require('./utils');

async function extractProductData(page, productUrl) {
  try {
    await page.goto(productUrl, { waitUntil: 'networkidle', timeout: 60000 });
    await randomDelay(800, 1800);

    // ── NAME ─────────────────────────────────────────────────────────────
    // Selector: main product heading
    const name = await page.$eval(
      'h1.product-name, h1[class*="product"], .product-title h1',
      el => el.textContent.trim()
    ).catch(() => null);
    if (!name) return null;

    // ── SHEIN PRODUCT ID ──────────────────────────────────────────────────
    // SHEIN product URLs look like: /p/some-name-prd1234567890.html
    const skuMatch = productUrl.match(/prd(\d+)/i);
    const source_sku = skuMatch ? skuMatch[1] : null;
    if (!source_sku) return null;

    // ── SALE PRICE (discountedPrice) ──────────────────────────────────────
    const priceText = await page.$eval(
      '.product-price .normal-price-ctn, [class*="price"] .price, .product-price',
      el => el.textContent.trim()
    ).catch(() => '0');
    const discountedPrice = parseFloat(priceText.replace(/[^0-9.]/g, '')) || 0;

    // ── ORIGINAL PRICE (basePrice / MRP) ─────────────────────────────────
    const mrpText = await page.$eval(
      '.product-price .del-price, [class*="del-price"], s.original-price',
      el => el.textContent.trim()
    ).catch(() => priceText);
    const basePrice = parseFloat(mrpText.replace(/[^0-9.]/g, '')) || discountedPrice;

    // ── DESCRIPTION ───────────────────────────────────────────────────────
    const description = await page.$eval(
      '.product-description, .goods-desc, [class*="product-desc"]',
      el => el.innerHTML.trim()
    ).catch(() => '');

    // ── IMAGES (raw CDN URLs) ─────────────────────────────────────────────
    // Returns up to 6 image URLs from the product gallery
    const imageUrls = await page.$$eval(
      '.product-image img, .product-media img, [class*="goods-img"] img',
      imgs => imgs
        .map(img => img.src || img.dataset.src || img.dataset.lazySrc)
        .filter(Boolean)
        .slice(0, 6)
    ).catch(() => []);

    // ── SIZES ─────────────────────────────────────────────────────────────
    // Returns size labels like 'S', 'M', 'L', 'XL', 'XXL', 'FREE_SIZE'
    const sizesRaw = await page.$$eval(
      '.size-item, [class*="size"] span, .product-size-list li',
      els => els.map(el => el.textContent.trim()).filter(Boolean)
    ).catch(() => []);

    // ── COLORS ────────────────────────────────────────────────────────────
    // Returns color name strings (will be mapped to hex in transform.js)
    const colorsRaw = await page.$$eval(
      '.color-item[title], .product-color-list li[title], [class*="color-item"]',
      els => els.map(el => el.getAttribute('title') || el.textContent.trim()).filter(Boolean)
    ).catch(() => []);

    // ── RATING ────────────────────────────────────────────────────────────
    const ratingText = await page.$eval(
      '.rating-num, [class*="rating"] .score',
      el => el.textContent.trim()
    ).catch(() => null);
    const averageRating = ratingText ? parseFloat(ratingText) : null;

    // ── REVIEW COUNT ──────────────────────────────────────────────────────
    const reviewCountText = await page.$eval(
      '.review-count, [class*="review"] .count',
      el => el.textContent.trim()
    ).catch(() => '0');
    const reviewCount = parseInt(reviewCountText.replace(/\D/g, '')) || 0;

    return {
      source_sku,
      source_url: productUrl,
      name,
      basePrice,
      discountedPrice,
      description,
      imageUrls,    // raw CDN — replaced by Cloudinary URLs after upload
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
```

---

## 7. DATA TRANSFORMER

### `transform.js`

Converts raw SHEIN data → your exact schema shape. This is the most important file.

```js
const slugify = require('slugify');
const { getColorHex } = require('./colorMap');

// ── GST RATE LOGIC ─────────────────────────────────────────────────────────
// India GST rules for apparel:
//   Price < ₹1000  → 5%   → 'RATE_5'
//   Price >= ₹1000 → 12%  → 'RATE_12'
function getGstRate(price) {
  return price < 1000 ? 'RATE_5' : 'RATE_12';
}

// ── SIZE NORMALIZER ────────────────────────────────────────────────────────
// Maps SHEIN size strings to your enum values
const sizeMap = {
  'xs':         'XS',
  'x-small':    'XS',
  's':          'S',
  'small':      'S',
  'm':          'M',
  'medium':     'M',
  'l':          'L',
  'large':      'L',
  'xl':         'XL',
  'x-large':    'XL',
  'xxl':        'XXL',
  '2xl':        'XXL',
  'xxxl':       'XXXL',
  '3xl':        'XXXL',
  'free size':  'FREE_SIZE',
  'freesize':   'FREE_SIZE',
  'one size':   'FREE_SIZE',
  'os':         'FREE_SIZE',
};

function normalizeSize(raw) {
  return sizeMap[raw.toLowerCase().trim()] || raw.toUpperCase();
}

// ── SKU GENERATOR ──────────────────────────────────────────────────────────
// Format: QXK-{CATEGORY_CODE}-{LAST6_OF_SHEIN_SKU}-{SIZE}
// Example: QXK-WD-567890-M
function generateSku(skuCode, source_sku, size) {
  const last6 = source_sku.slice(-6);
  return `QXK-${skuCode}-${last6}-${size}`;
}

// ── MAIN TRANSFORM FUNCTION ────────────────────────────────────────────────
/**
 * Takes raw extracted data + category metadata + Cloudinary image objects
 * and returns a product object matching your exact DB schema.
 *
 * @param {Object} raw         - Output from extract.js
 * @param {Object} categoryMeta - Entry from categories.js
 * @param {Array}  cloudinaryImages - Output from images.js (already uploaded)
 * @returns {Object} - Ready to insert into your DB
 */
function transformProduct(raw, categoryMeta, cloudinaryImages) {
  const { source_sku, name, basePrice, discountedPrice,
          sizesRaw, colorsRaw, averageRating, reviewCount } = raw;

  // ── VARIANTS ──────────────────────────────────────────────────────────
  // Cross-product of sizes × colors.
  // If SHEIN gives no sizes, default to FREE_SIZE.
  // If SHEIN gives no colors, default to a single 'Multicolor' variant.

  const sizes  = sizesRaw.length  > 0 ? sizesRaw.map(normalizeSize)  : ['FREE_SIZE'];
  const colors = colorsRaw.length > 0 ? colorsRaw                    : ['Multicolor'];

  const variants = [];
  for (const size of sizes) {
    for (const color of colors) {
      variants.push({
        sku:             generateSku(categoryMeta.skuCode, source_sku, size),
        size,
        color,
        colorHex:        getColorHex(color),
        stock:           50,          // default stock — update manually or via inventory sync
        additionalPrice: 0,
        status:          'ACTIVE',
      });
    }
  }

  // ── IMAGES ────────────────────────────────────────────────────────────
  // First image = primary. Rest are secondary.
  const images = cloudinaryImages.map((img, index) => ({
    url:       img.secure_url,        // Cloudinary's permanent HTTPS URL
    isPrimary: index === 0,
    altText:   index === 0
      ? `Front view of ${name}`
      : `${name} - view ${index + 1}`,
  }));

  return {
    name,
    slug:            slugify(name + '-' + source_sku, { lower: true, strict: true }),
    brand:           'SHEIN India',
    basePrice,
    discountedPrice,
    gstRate:         getGstRate(discountedPrice),
    gender:          categoryMeta.gender,           // 'FEMALE' | 'MALE'
    category: {
      name: categoryMeta.categoryName,
      slug: categoryMeta.categorySlug,
    },
    variants,
    images,
    averageRating:   averageRating || 0,
    reviewCount:     reviewCount   || 0,
    // ── Internal tracking fields (not in your schema, but useful) ──────
    _source_sku:     source_sku,
    _source_url:     raw.source_url,
  };
}

module.exports = { transformProduct };
```

---

## 8. CLOUDINARY IMAGE UPLOADER

### `images.js`

```js
const cloudinary = require('cloudinary').v2;
const axios      = require('axios');
require('dotenv').config();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const FOLDER = process.env.CLOUDINARY_FOLDER || 'products/shein';

/**
 * Downloads an image from a SHEIN CDN URL and uploads it to Cloudinary.
 * Returns the Cloudinary response object ({ secure_url, public_id, ... })
 * or null if it fails.
 */
async function uploadImageToCloudinary(imageUrl, source_sku, index) {
  try {
    // Download image as buffer
    const response = await axios.get(imageUrl, {
      responseType: 'arraybuffer',
      timeout: 20000,
      headers: {
        Referer:      'https://www.sheinindia.in/',
        'User-Agent': 'Mozilla/5.0',
      },
    });

    // Convert buffer to base64 data URI
    const base64 = Buffer.from(response.data).toString('base64');
    const mimeType = response.headers['content-type'] || 'image/jpeg';
    const dataUri = `data:${mimeType};base64,${base64}`;

    // Upload to Cloudinary
    const result = await cloudinary.uploader.upload(dataUri, {
      folder:          FOLDER,
      public_id:       `${source_sku}_${index}`,
      overwrite:       false,              // skip if already uploaded (re-run safe)
      transformation:  [
        { width: 1200, crop: 'limit' },    // max 1200px wide
        { quality: 'auto:good' },
        { fetch_format: 'auto' },           // serve WebP to modern browsers
      ],
    });

    return result;

  } catch (err) {
    console.warn(`⚠️  Cloudinary upload failed [${source_sku}][${index}]: ${err.message}`);
    return null;
  }
}

/**
 * Uploads all images for a product to Cloudinary.
 * Returns array of successful Cloudinary result objects.
 */
async function uploadAllProductImages(imageUrls, source_sku) {
  const results = [];
  for (let i = 0; i < imageUrls.length; i++) {
    const result = await uploadImageToCloudinary(imageUrls[i], source_sku, i);
    if (result) results.push(result);
  }
  return results;
}

module.exports = { uploadAllProductImages };
```

---

## 9. DATABASE LAYER

### 9.1 SQL Schema

Run this **once** before the first scraper run.
If your tables already exist, skip creation and check column names match.

```sql
-- ── PRODUCTS TABLE ────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS products (
  id                SERIAL PRIMARY KEY,
  name              VARCHAR(512)   NOT NULL,
  slug              VARCHAR(512)   UNIQUE NOT NULL,
  brand             VARCHAR(128)   DEFAULT 'SHEIN India',
  base_price        DECIMAL(10,2)  NOT NULL,
  discounted_price  DECIMAL(10,2),
  gst_rate          VARCHAR(16),                   -- 'RATE_5' | 'RATE_12'
  gender            VARCHAR(16),                   -- 'FEMALE' | 'MALE' | 'UNISEX'
  category_name     VARCHAR(128),
  category_slug     VARCHAR(128),
  description       TEXT,
  average_rating    DECIMAL(3,2)   DEFAULT 0,
  review_count      INT            DEFAULT 0,
  source_sku        VARCHAR(64)    UNIQUE,          -- SHEIN's product ID (dedup key)
  source_url        TEXT,
  created_at        TIMESTAMP      DEFAULT NOW(),
  updated_at        TIMESTAMP      DEFAULT NOW()
);

-- ── PRODUCT VARIANTS TABLE ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS product_variants (
  id                SERIAL PRIMARY KEY,
  product_id        INT            REFERENCES products(id) ON DELETE CASCADE,
  sku               VARCHAR(128)   UNIQUE NOT NULL,
  size              VARCHAR(32),
  color             VARCHAR(128),
  color_hex         VARCHAR(16),
  stock             INT            DEFAULT 50,
  additional_price  DECIMAL(10,2)  DEFAULT 0,
  status            VARCHAR(16)    DEFAULT 'ACTIVE'
);

-- ── PRODUCT IMAGES TABLE ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS product_images (
  id          SERIAL PRIMARY KEY,
  product_id  INT     REFERENCES products(id) ON DELETE CASCADE,
  url         TEXT    NOT NULL,
  is_primary  BOOLEAN DEFAULT FALSE,
  alt_text    VARCHAR(512)
);

-- Useful indexes
CREATE INDEX IF NOT EXISTS idx_products_gender        ON products(gender);
CREATE INDEX IF NOT EXISTS idx_products_category_slug ON products(category_slug);
CREATE INDEX IF NOT EXISTS idx_products_source_sku    ON products(source_sku);
CREATE INDEX IF NOT EXISTS idx_variants_product_id    ON product_variants(product_id);
CREATE INDEX IF NOT EXISTS idx_images_product_id      ON product_images(product_id);
```

> **MySQL note:** Replace `SERIAL` → `INT AUTO_INCREMENT`, `BOOLEAN` → `TINYINT(1)`, `TEXT[]` → `JSON`.

### 9.2 `db.js`

```js
const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host:     process.env.DB_HOST,
  port:     parseInt(process.env.DB_PORT),
  database: process.env.DB_NAME,
  user:     process.env.DB_USER,
  password: process.env.DB_PASS,
});

/**
 * Inserts a fully transformed product (with variants and images).
 * Returns { inserted: true, productId } or { inserted: false } if duplicate.
 */
async function insertProduct(product) {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // ── Duplicate check ───────────────────────────────────────────────────
    const dup = await client.query(
      'SELECT id FROM products WHERE source_sku = $1',
      [product._source_sku]
    );
    if (dup.rows.length > 0) {
      await client.query('ROLLBACK');
      return { inserted: false };
    }

    // ── Insert product row ────────────────────────────────────────────────
    const productResult = await client.query(
      `INSERT INTO products
         (name, slug, brand, base_price, discounted_price, gst_rate,
          gender, category_name, category_slug, average_rating,
          review_count, source_sku, source_url)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
       RETURNING id`,
      [
        product.name,
        product.slug,
        product.brand,
        product.basePrice,
        product.discountedPrice,
        product.gstRate,
        product.gender,
        product.category.name,
        product.category.slug,
        product.averageRating,
        product.reviewCount,
        product._source_sku,
        product._source_url,
      ]
    );
    const productId = productResult.rows[0].id;

    // ── Insert variants ───────────────────────────────────────────────────
    for (const v of product.variants) {
      await client.query(
        `INSERT INTO product_variants
           (product_id, sku, size, color, color_hex, stock, additional_price, status)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
         ON CONFLICT (sku) DO NOTHING`,  // skip if SKU already exists
        [productId, v.sku, v.size, v.color, v.colorHex, v.stock, v.additionalPrice, v.status]
      );
    }

    // ── Insert images ─────────────────────────────────────────────────────
    for (const img of product.images) {
      await client.query(
        `INSERT INTO product_images (product_id, url, is_primary, alt_text)
         VALUES ($1,$2,$3,$4)`,
        [productId, img.url, img.isPrimary, img.altText]
      );
    }

    await client.query('COMMIT');
    return { inserted: true, productId };

  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

module.exports = { pool, insertProduct };
```

---

## 10. UTILITIES

### `utils.js`

```js
const fs    = require('fs-extra');
const chalk = require('chalk');

function randomDelay(min, max) {
  const ms = Math.floor(Math.random() * (max - min + 1)) + min;
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function log(entry) {
  const logPath = './scrape_log.json';
  let existing = [];
  try { existing = await fs.readJSON(logPath); } catch (_) {}
  existing.push({ ts: new Date().toISOString(), ...entry });
  await fs.writeJSON(logPath, existing, { spaces: 2 });
}

function print(status, msg) {
  const icons = { ok: chalk.green('✔'), skip: chalk.yellow('↷'), err: chalk.red('✖'), info: chalk.cyan('ℹ') };
  console.log(`${icons[status] || '•'} ${msg}`);
}

module.exports = { randomDelay, log, print };
```

---

## 11. MAIN ORCHESTRATOR

### `scraper.js`

```js
require('dotenv').config();
const pLimit                        = require('p-limit');
const { launchBrowser }             = require('./browser');
const { scrapeProductURLsFromCategory } = require('./scrape');
const { extractProductData }        = require('./extract');
const { transformProduct }          = require('./transform');
const { uploadAllProductImages }    = require('./images');
const { insertProduct }             = require('./db');
const categories                    = require('./categories');
const { randomDelay, log, print }   = require('./utils');

const LIMIT   = pLimit(parseInt(process.env.MAX_CONCURRENT_PAGES) || 2);
const PER_CAT = parseInt(process.env.PRODUCTS_PER_CATEGORY) || 50;

async function run() {
  const { browser, context } = await launchBrowser();

  let totalInserted = 0;
  let totalSkipped  = 0;
  let totalFailed   = 0;

  for (const categoryMeta of categories) {
    print('info', `\n📂 Category: ${categoryMeta.categoryName}`);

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

    // ── Step 2: Process each product (scrape → transform → upload → insert)
    await Promise.all(
      productUrls.map(url =>
        LIMIT(async () => {
          const page = await context.newPage();
          try {
            await randomDelay(
              parseInt(process.env.MIN_DELAY_MS),
              parseInt(process.env.MAX_DELAY_MS)
            );

            // 2a. Extract raw data from product page
            const raw = await extractProductData(page, url);
            if (!raw) { totalFailed++; return; }

            // 2b. Upload images to Cloudinary
            const cloudinaryImages = await uploadAllProductImages(raw.imageUrls, raw.source_sku);
            if (cloudinaryImages.length === 0) {
              print('err', `   No images uploaded for ${raw.source_sku} — skipping`);
              totalFailed++;
              return;
            }

            // 2c. Transform raw data → your exact schema
            const product = transformProduct(raw, categoryMeta, cloudinaryImages);

            // 2d. Insert into DB (with variants + images)
            const { inserted, productId } = await insertProduct(product);

            if (inserted) {
              totalInserted++;
              print('ok', `   [${totalInserted}] ${product.name} → DB id ${productId}`);
              await log({ event: 'inserted', id: productId, sku: raw.source_sku, name: product.name });
            } else {
              totalSkipped++;
              print('skip', `   Duplicate: ${raw.source_sku}`);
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

    print('info', `   ✔ Done. Cooling down...`);
    await randomDelay(5000, 9000);  // pause between categories
  }

  await browser.close();

  console.log('\n══════════════════════════════════════════');
  console.log(`✔  Inserted : ${totalInserted}`);
  console.log(`↷  Skipped  : ${totalSkipped}`);
  console.log(`✖  Failed   : ${totalFailed}`);
  console.log(`📄 Log      : ./scrape_log.json`);
  console.log('══════════════════════════════════════════\n');
}

run().catch(console.error);
```

**Run:**
```bash
node scraper.js
```

---

## 12. REACHING 500+ PRODUCTS

| Group | Categories | Target per Category | Estimated Total |
|---|---|---|---|
| Women's Clothing | 15 | 50 | ~750 |
| Men's Clothing | 12 | 50 | ~600 |
| **Combined** | **27** | **50 each** | **~1,350** |

`PRODUCTS_PER_CATEGORY=50` in `.env` gives you a comfortable 500+ buffer.
Reduce to 20 per category for a quicker first test run.

---

## 13. SAMPLE OUTPUT RECORD

After a successful insert, one product in your DB will look like this:

```json
{
  "id": 201,
  "name": "SHEIN Floral Print Wrap Midi Dress",
  "slug": "shein-floral-print-wrap-midi-dress-8841234567",
  "brand": "SHEIN India",
  "basePrice": 1599,
  "discountedPrice": 1199,
  "gstRate": "RATE_12",
  "gender": "FEMALE",
  "category": { "name": "Women's Dresses", "slug": "women-dresses" },
  "variants": [
    { "sku": "QXK-WD-234567-S",  "size": "S",  "color": "Floral", "colorHex": "#FLORAL", "stock": 50, "additionalPrice": 0, "status": "ACTIVE" },
    { "sku": "QXK-WD-234567-M",  "size": "M",  "color": "Floral", "colorHex": "#FLORAL", "stock": 50, "additionalPrice": 0, "status": "ACTIVE" },
    { "sku": "QXK-WD-234567-L",  "size": "L",  "color": "Floral", "colorHex": "#FLORAL", "stock": 50, "additionalPrice": 0, "status": "ACTIVE" },
    { "sku": "QXK-WD-234567-XL", "size": "XL", "color": "Floral", "colorHex": "#FLORAL", "stock": 50, "additionalPrice": 0, "status": "ACTIVE" }
  ],
  "images": [
    { "url": "https://res.cloudinary.com/your_cloud/image/upload/products/shein/8841234567_0.jpg", "isPrimary": true,  "altText": "Front view of SHEIN Floral Print Wrap Midi Dress" },
    { "url": "https://res.cloudinary.com/your_cloud/image/upload/products/shein/8841234567_1.jpg", "isPrimary": false, "altText": "SHEIN Floral Print Wrap Midi Dress - view 2" }
  ],
  "averageRating": 4.3,
  "reviewCount": 87
}
```

---

## 14. KNOWN ISSUES & FIXES

| Problem | Fix |
|---|---|
| SHEIN detects bot | Realistic user-agent + random delays in `browser.js` |
| Products don't appear (JS lazy-load) | Scroll loop in `scrape.js` |
| SHEIN CDN blocks image download | `Referer: sheinindia.in` header in `images.js` |
| Color hex shows `#000000` for known color | Add the color name to `colorMap.js` |
| Cloudinary upload fails | Check `.env` credentials; ensure Cloudinary plan allows unsigned uploads |
| Duplicate products on re-run | `source_sku` UNIQUE + pre-check in `db.js` prevents re-insertion |
| Selectors stop matching | SHEIN changed markup — inspect in Chrome DevTools and update `extract.js` |
| Missing sizes → no variants | Defaults to `FREE_SIZE` in `transform.js` |

---

*Instruction file for Claude Opus 4.6 — tailored to QuickXKart schema*
*sheinindia.in → Cloudinary + PostgreSQL | 500+ products | FEMALE & MALE clothing*
