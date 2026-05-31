import { prisma } from '../../config/db.js';
import { AppError } from '../../middleware/errorHandler.js';
import { generateCategorySlug } from '../../utils/slugify.js';
import { buildPaginationMeta } from '../../utils/pagination.js';

// ── Get Category Tree ───────────────────────────────────────────────────────

export async function getCategoryTree() {
  const categories = await prisma.category.findMany({
    where: { isActive: true, parentId: null },
    orderBy: { sortOrder: 'asc' },
    include: {
      children: {
        where: { isActive: true },
        orderBy: { sortOrder: 'asc' },
        include: {
          children: {
            where: { isActive: true },
            orderBy: { sortOrder: 'asc' },
          },
        },
      },
      _count: { select: { products: true } },
    },
  });

  return categories;
}

// ── Get Category by Slug + Products ─────────────────────────────────────────

export async function getCategoryBySlug(
  slug: string,
  page = 1,
  limit = 20,
) {
  const category = await prisma.category.findUnique({
    where: { slug },
    include: {
      children: {
        where: { isActive: true },
        orderBy: { sortOrder: 'asc' },
      },
    },
  });

  if (!category || !category.isActive) {
    throw new AppError(404, 'NOT_FOUND', 'Category not found');
  }

  const skip = (page - 1) * limit;

  // Roll up subcategory products so a parent category aggregates its children.
  const categoryIds = category.children.length
    ? [category.id, ...category.children.map((c) => c.id)]
    : [category.id];
  const productWhere = {
    categoryId: { in: categoryIds },
    isActive: true,
    isDeleted: false,
  } as const;

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where: productWhere,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        images: {
          where: { isPrimary: true },
          take: 1,
          select: { url: true, altText: true },
        },
      },
    }),
    prisma.product.count({ where: productWhere }),
  ]);

  return {
    category,
    products,
    pagination: buildPaginationMeta(total, page, limit),
  };
}

// ── Admin: Create Category ──────────────────────────────────────────────────

export async function createCategory(data: {
  name: string;
  parentId?: number | null;
  description?: string | null;
  imageUrl?: string | null;
  sortOrder?: number;
}) {
  const slug = await generateCategorySlug(data.name);

  return prisma.category.create({
    data: {
      name: data.name,
      slug,
      parentId: data.parentId ?? null,
      description: data.description ?? null,
      imageUrl: data.imageUrl ?? null,
      sortOrder: data.sortOrder ?? 0,
    },
  });
}

// ── Admin: Update Category ──────────────────────────────────────────────────

export async function updateCategory(
  categoryId: number,
  data: {
    name?: string;
    parentId?: number | null;
    description?: string | null;
    imageUrl?: string | null;
    isActive?: boolean;
    sortOrder?: number;
  },
) {
  const existing = await prisma.category.findUnique({ where: { id: categoryId } });
  if (!existing) {
    throw new AppError(404, 'NOT_FOUND', 'Category not found');
  }

  let slug = existing.slug;
  if (data.name && data.name !== existing.name) {
    slug = await generateCategorySlug(data.name);
  }

  return prisma.category.update({
    where: { id: categoryId },
    data: { ...data, slug },
  });
}

// ── Admin: Delete Category ──────────────────────────────────────────────────

export async function deleteCategory(categoryId: number) {
  const existing = await prisma.category.findUnique({
    where: { id: categoryId },
    include: { _count: { select: { products: true, children: true } } },
  });

  if (!existing) {
    throw new AppError(404, 'NOT_FOUND', 'Category not found');
  }

  if (existing._count.products > 0) {
    throw new AppError(
      409,
      'CONFLICT',
      `Cannot delete category with ${existing._count.products} products. Move or delete products first.`,
    );
  }

  if (existing._count.children > 0) {
    throw new AppError(
      409,
      'CONFLICT',
      `Cannot delete category with ${existing._count.children} subcategories. Delete subcategories first.`,
    );
  }

  // Soft delete by deactivating
  return prisma.category.update({
    where: { id: categoryId },
    data: { isActive: false },
  });
}
