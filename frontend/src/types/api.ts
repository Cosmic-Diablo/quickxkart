/**
 * Standard backend response envelope (PRD §11.4 — verified against
 * `backend/src/utils/response.ts`).
 */

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  nextPage: number | null;
}

export interface ApiSuccess<T> {
  success: true;
  data: T;
  message?: string;
  pagination?: PaginationMeta;
}

export interface ApiError {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export type ApiResponse<T> = ApiSuccess<T>;

/** Filter shape used in product list URL state */
export interface ProductFilters {
  page?: number;
  limit?: number;
  categoryId?: number;
  categorySlug?: string;
  /** Keyword refinement applied within the category scope (curated subcategories). */
  q?: string;
  minPrice?: number; // paise
  maxPrice?: number; // paise
  size?: string[];
  color?: string[];
  isFeatured?: boolean;
  sort?: 'newest' | 'price_asc' | 'price_desc' | 'popular';
}
