import { prisma } from '../../config/db.js';
import { Prisma } from '@prisma/client';
import { AppError } from '../../middleware/errorHandler.js';
import { generateProductSlug } from '../../utils/slugify.js';
import { buildPaginationMeta } from '../../utils/pagination.js';
import type { CreateProductInput, UpdateProductInput, ProductListQuery } from './product.schema.js';

// ── List Products ───────────────────────────────────────────────────────────

export async function listProducts(query: ProductListQuery) {
  const where: Prisma.ProductWhereInput = {
    isActive: true,
    isDeleted: false,
  };

  // Filters
  // Category rollup: when a top-level category is requested, include products
  // assigned to any of its (active) subcategories too, so e.g. /category/jewelry
  // aggregates Necklaces/Earrings/… while /category/jewelry-necklaces stays exact.
  if (query.categoryId) {
    const children = await prisma.category.findMany({
      where: { parentId: query.categoryId, isActive: true },
      select: { id: true },
    });
    where.categoryId = children.length
      ? { in: [query.categoryId, ...children.map((c) => c.id)] }
      : query.categoryId;
  }
  if (query.brand) where.brand = { contains: query.brand };
  if (query.minPrice || query.maxPrice) {
    where.basePrice = {
      ...(query.minPrice ? { gte: query.minPrice } : {}),
      ...(query.maxPrice ? { lte: query.maxPrice } : {}),
    };
  }
  if (query.size) {
    where.variants = {
      some: { size: query.size as Prisma.EnumSizeFilter['equals'], status: 'ACTIVE' },
    };
  }
  if (query.color) {
    where.variants = {
      some: { color: { contains: query.color }, status: 'ACTIVE' },
    };
  }
  // Keyword refinement within the (already category-scoped) result set. Each
  // whitespace term must match name/tags/description (AND across terms, OR
  // across columns) — mirrors the storefront search so a flat category can be
  // sliced into curated sub-segments (e.g. Men → Hoodies) without child rows.
  if (query.q) {
    const terms = query.q.split(/\s+/).filter(Boolean).slice(0, 6);
    if (terms.length) {
      where.AND = terms.map((t) => ({
        OR: [
          { name: { contains: t } },
          { tags: { contains: t } },
          { description: { contains: t } },
        ],
      }));
    }
  }

  // Sort
  let orderBy: Prisma.ProductOrderByWithRelationInput;
  switch (query.sort) {
    case 'price_asc':
      orderBy = { basePrice: 'asc' };
      break;
    case 'price_desc':
      orderBy = { basePrice: 'desc' };
      break;
    case 'featured':
      orderBy = { isFeatured: 'desc' };
      break;
    case 'newest':
    default:
      orderBy = { createdAt: 'desc' };
      break;
  }

  const skip = (query.page - 1) * query.limit;

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy,
      skip,
      take: query.limit,
      include: {
        category: { select: { id: true, name: true, slug: true } },
        images: {
          where: { isPrimary: true },
          take: 1,
          select: { url: true, altText: true },
        },
        _count: { select: { variants: true } },
      },
    }),
    prisma.product.count({ where }),
  ]);

  return {
    products,
    pagination: buildPaginationMeta(total, query.page, query.limit),
  };
}

// ── Featured Products ───────────────────────────────────────────────────────

export async function getFeaturedProducts(limit = 20) {
  return prisma.product.findMany({
    where: { isActive: true, isDeleted: false, isFeatured: true },
    take: limit,
    orderBy: { createdAt: 'desc' },
    include: {
      category: { select: { id: true, name: true, slug: true } },
      images: {
        where: { isPrimary: true },
        take: 1,
        select: { url: true, altText: true },
      },
    },
  });
}

// ── Product Detail by Slug ──────────────────────────────────────────────────

export async function getProductBySlug(slug: string) {
  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      category: { select: { id: true, name: true, slug: true } },
      variants: {
        where: { status: { not: 'DISCONTINUED' } },
        orderBy: { size: 'asc' },
      },
      images: {
        orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }],
      },
    },
  });

  if (!product || product.isDeleted || !product.isActive) {
    throw new AppError(404, 'NOT_FOUND', 'Product not found');
  }

  return product;
}

// ── Admin: Create Product ───────────────────────────────────────────────────

export async function createProduct(data: CreateProductInput) {
  const slug = await generateProductSlug(data.name);

  // Auto-determine GST rate from price if not provided
  const gstRate = data.gstRate ?? (data.basePrice <= 99900 ? 'RATE_5' : 'RATE_12');

  return prisma.product.create({
    data: {
      slug,
      name: data.name,
      description: data.description,
      brand: data.brand ?? null,
      categoryId: data.categoryId,
      basePrice: data.basePrice,
      discountedPrice: data.discountedPrice ?? null,
      gstRate,
      fabric: data.fabric ?? null,
      careInstructions: data.careInstructions ?? null,
      tags: data.tags ?? null,
      isActive: data.isActive ?? true,
      isFeatured: data.isFeatured ?? false,
    },
    include: {
      category: { select: { id: true, name: true, slug: true } },
    },
  });
}

// ── Admin: Update Product ───────────────────────────────────────────────────

export async function updateProduct(productId: number, data: UpdateProductInput) {
  const existing = await prisma.product.findUnique({ where: { id: productId } });
  if (!existing || existing.isDeleted) {
    throw new AppError(404, 'NOT_FOUND', 'Product not found');
  }

  // Re-generate slug if name changed
  let slug = existing.slug;
  if (data.name && data.name !== existing.name) {
    slug = await generateProductSlug(data.name);
  }

  return prisma.product.update({
    where: { id: productId },
    data: {
      ...data,
      slug,
    },
    include: {
      category: { select: { id: true, name: true, slug: true } },
    },
  });
}

// ── Admin: Soft Delete Product ──────────────────────────────────────────────

export async function deleteProduct(productId: number) {
  const existing = await prisma.product.findUnique({ where: { id: productId } });
  if (!existing || existing.isDeleted) {
    throw new AppError(404, 'NOT_FOUND', 'Product not found');
  }

  return prisma.product.update({
    where: { id: productId },
    data: {
      isDeleted: true,
      isActive: false,
      deletedAt: new Date(),
    },
  });
}
