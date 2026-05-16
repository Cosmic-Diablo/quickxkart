import { prisma } from '../config/db.js';

/**
 * Generates a URL-safe slug from a string.
 * Handles unicode, strips special chars, lowercases, trims.
 */
function toSlug(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')      // Replace spaces with -
    .replace(/[^\w-]+/g, '')    // Remove all non-word chars (except -)
    .replace(/--+/g, '-')       // Replace multiple - with single -
    .replace(/^-+/, '')         // Trim - from start
    .replace(/-+$/, '');        // Trim - from end
}

/**
 * Generates a unique slug for a Product.
 * Appends -2, -3, etc. if the slug already exists.
 */
export async function generateProductSlug(name: string): Promise<string> {
  const base = toSlug(name);
  let slug = base;
  let counter = 1;

  while (true) {
    const existing = await prisma.product.findUnique({ where: { slug } });
    if (!existing) return slug;
    counter++;
    slug = `${base}-${counter}`;
  }
}

/**
 * Generates a unique slug for a Category.
 */
export async function generateCategorySlug(name: string): Promise<string> {
  const base = toSlug(name);
  let slug = base;
  let counter = 1;

  while (true) {
    const existing = await prisma.category.findUnique({ where: { slug } });
    if (!existing) return slug;
    counter++;
    slug = `${base}-${counter}`;
  }
}
