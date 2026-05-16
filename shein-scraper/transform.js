const slugify = require('slugify');
const { getColorHex } = require('./colorMap');

// ── GST RATE LOGIC ─────────────────────────────────────────────────────────
// India GST rules for apparel:
//   Price < ₹1000  -> 5%   -> 'RATE_5'
//   Price >= ₹1000 -> 12%  -> 'RATE_12'
function getGstRate(priceRupees) {
  return priceRupees < 1000 ? 'RATE_5' : 'RATE_12';
}

// ── SIZE NORMALIZER ────────────────────────────────────────────────────────
// Maps SHEIN size strings to the Prisma `Size` enum.
// Returns null if the input cannot map to a valid enum member, so the caller
// can skip the variant rather than crash on an unknown enum value.
const sizeMap = {
  'xs':        'XS',
  'x-small':   'XS',
  's':         'S',
  'small':     'S',
  'm':         'M',
  'medium':    'M',
  'l':         'L',
  'large':     'L',
  'xl':        'XL',
  'x-large':   'XL',
  'xxl':       'XXL',
  '2xl':       'XXL',
  'xxxl':      'XXXL',
  '3xl':       'XXXL',
  'free size': 'FREE_SIZE',
  'freesize':  'FREE_SIZE',
  'one size':  'FREE_SIZE',
  'os':        'FREE_SIZE',
};

const VALID_SIZES = new Set(['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL', 'FREE_SIZE']);

function normalizeSize(raw) {
  if (!raw) return null;
  const key = String(raw).toLowerCase().trim();
  const mapped = sizeMap[key];
  if (mapped) return mapped;
  const upper = String(raw).toUpperCase().trim();
  return VALID_SIZES.has(upper) ? upper : null;
}

// ── SKU GENERATOR ──────────────────────────────────────────────────────────
// Format: QXK-{CATEGORY_CODE}-{LAST6_OF_SHEIN_SKU}-{SIZE}
function generateSku(skuCode, source_sku, size) {
  const last6 = source_sku.slice(-6);
  return `QXK-${skuCode}-${last6}-${size}`;
}

/**
 * Takes raw extracted data + category metadata + Cloudinary image objects
 * and returns a product object shaped to match the QuickXKart Prisma schema.
 *
 * Notes:
 *  - Prices are converted to paise (Int) — `Product.basePrice` / `discountedPrice` are Int.
 *  - Category lookup/upsert happens in db.js (this function only forwards slug+name).
 *  - `_source_sku` and `_source_url` are tracking fields used by db.js; they are not columns.
 */
function transformProduct(raw, categoryMeta, cloudinaryImages) {
  const {
    source_sku,
    name,
    basePrice,
    discountedPrice,
    description,
    sizesRaw,
    colorsRaw,
    averageRating,
    reviewCount,
  } = raw;

  // ── VARIANTS ──────────────────────────────────────────────────────────
  // Cross-product of sizes x colors.
  // If SHEIN gives no sizes, default to FREE_SIZE.
  // If SHEIN gives no colors, default to a single 'Multicolor' variant.
  const normalizedSizes = (sizesRaw.length > 0 ? sizesRaw.map(normalizeSize) : ['FREE_SIZE'])
    .filter(Boolean);
  const sizes = normalizedSizes.length > 0 ? [...new Set(normalizedSizes)] : ['FREE_SIZE'];
  const colors = colorsRaw.length > 0 ? colorsRaw : ['Multicolor'];

  const variants = [];
  for (const size of sizes) {
    for (const color of colors) {
      variants.push({
        sku:             generateSku(categoryMeta.skuCode, source_sku, size),
        size,                         // valid Size enum member
        color,
        colorHex:        getColorHex(color),
        stock:           50,
        additionalPrice: 0,
        status:          'ACTIVE',
      });
    }
  }

  // ── IMAGES ────────────────────────────────────────────────────────────
  const images = cloudinaryImages.map((img, index) => ({
    cloudinaryId: img.public_id,        // required by Prisma ProductImage.cloudinaryId
    url:          img.secure_url,
    isPrimary:    index === 0,
    sortOrder:    index,
    altText:      index === 0 ? `Front view of ${name}` : `${name} - view ${index + 1}`,
  }));

  // ── PRICES → paise (Int) ──────────────────────────────────────────────
  const basePricePaise       = Math.round((basePrice       || 0) * 100);
  const discountedPricePaise = discountedPrice
    ? Math.round(discountedPrice * 100)
    : null;

  return {
    name,
    slug:            slugify(name + '-' + source_sku, { lower: true, strict: true }),
    brand:           'SHEIN India',
    description:     description || '',                  // Product.description is NOT NULL
    basePrice:       basePricePaise,
    discountedPrice: discountedPricePaise,
    gstRate:         getGstRate(discountedPrice || basePrice || 0),
    gender:          categoryMeta.gender,                // 'MALE' | 'FEMALE' | 'UNISEX' | 'KIDS'
    category: {
      name: categoryMeta.categoryName,
      slug: categoryMeta.categorySlug,
    },
    variants,
    images,
    averageRating: averageRating || 0,
    reviewCount:   reviewCount   || 0,
    // ── Tracking fields used by db.js (not columns) ───────────────────
    _source_sku: source_sku,
    _source_url: raw.source_url,
  };
}

module.exports = { transformProduct };
