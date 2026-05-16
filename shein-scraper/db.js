const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host:               process.env.DB_HOST,
  port:               parseInt(process.env.DB_PORT, 10) || 3306,
  database:           process.env.DB_NAME,
  user:               process.env.DB_USER,
  password:           process.env.DB_PASS,
  waitForConnections: true,
  connectionLimit:    10,
  // Prisma stores enums + JSON-ish columns as standard text — multiple statements not needed
});

// ── Category cache: avoid hammering Category table with the same lookup ──
const categoryCache = new Map();

/**
 * Upserts a Category row by slug and returns its id.
 * Uses INSERT ... ON DUPLICATE KEY UPDATE so existing categories are reused.
 */
async function upsertCategory(conn, name, slug) {
  if (categoryCache.has(slug)) return categoryCache.get(slug);

  // ON DUPLICATE KEY UPDATE id=LAST_INSERT_ID(id) trick lets us read back the id either way.
  await conn.query(
    `INSERT INTO Category (name, slug, isActive, sortOrder)
       VALUES (?, ?, 1, 0)
     ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id)`,
    [name, slug]
  );

  const [rows] = await conn.query(
    `SELECT id FROM Category WHERE slug = ? LIMIT 1`,
    [slug]
  );
  const id = rows[0]?.id;
  if (!id) throw new Error(`Failed to upsert category: ${slug}`);
  categoryCache.set(slug, id);
  return id;
}

/**
 * Inserts a fully transformed product (with variants and images) into MySQL.
 * Returns { inserted: true, productId } or { inserted: false } if it's a duplicate (slug already present).
 *
 * Schema notes (matches Prisma):
 *  - Table names are PascalCase: Product, ProductVariant, ProductImage, Category
 *  - Parameter syntax uses `?` (mysql2)
 *  - `Product.slug` is the UNIQUE dedup key (Prisma schema has no source_sku column)
 *  - Prices are stored as Int paise — the transform layer already multiplied x100
 *  - `description` is NOT NULL — transform.js defaults to ''
 *  - `ProductImage` requires `cloudinaryId`
 */
async function insertProduct(product) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // ── Duplicate check (by slug, since there is no source_sku column) ─
    const [dup] = await conn.query(
      `SELECT id FROM Product WHERE slug = ? LIMIT 1`,
      [product.slug]
    );
    if (dup.length > 0) {
      await conn.rollback();
      return { inserted: false };
    }

    // ── Ensure Category exists, get its id ─────────────────────────────
    const categoryId = await upsertCategory(
      conn,
      product.category.name,
      product.category.slug
    );

    // ── Insert Product ─────────────────────────────────────────────────
    const [productResult] = await conn.query(
      `INSERT INTO Product
         (slug, name, description, brand, categoryId,
          basePrice, discountedPrice, gstRate, gender,
          isActive, isFeatured, isDeleted,
          averageRating, reviewCount,
          createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?,
               ?, ?, ?, ?,
               1, 0, 0,
               ?, ?,
               NOW(), NOW())`,
      [
        product.slug,
        product.name,
        product.description,
        product.brand,
        categoryId,
        product.basePrice,
        product.discountedPrice,
        product.gstRate,
        product.gender,
        product.averageRating,
        product.reviewCount,
      ]
    );
    const productId = productResult.insertId;

    // ── Insert Variants ────────────────────────────────────────────────
    // Variant SKUs are UNIQUE in Prisma — use INSERT IGNORE to skip collisions.
    for (const v of product.variants) {
      await conn.query(
        `INSERT IGNORE INTO ProductVariant
           (productId, sku, size, color, colorHex, stock, additionalPrice, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [productId, v.sku, v.size, v.color, v.colorHex, v.stock, v.additionalPrice, v.status]
      );
    }

    // ── Insert Images ──────────────────────────────────────────────────
    for (const img of product.images) {
      await conn.query(
        `INSERT INTO ProductImage
           (productId, cloudinaryId, url, altText, sortOrder, isPrimary)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [productId, img.cloudinaryId, img.url, img.altText, img.sortOrder, img.isPrimary ? 1 : 0]
      );
    }

    await conn.commit();
    return { inserted: true, productId };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

module.exports = { pool, insertProduct };
