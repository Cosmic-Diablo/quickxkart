import { apiClient, unwrap } from './client';
import type { ApiSuccess } from '@/types/api';
import type { Category } from '@/types/product';

export const categoriesApi = {
  /** Returns the full category tree (parents with `children` populated). */
  async getTree(): Promise<Category[]> {
    const res = await apiClient.get<ApiSuccess<Category[]>>('/categories');
    return unwrap(res);
  },

  async getBySlug(slug: string): Promise<Category> {
    const res = await apiClient.get<ApiSuccess<Category>>(
      `/categories/${encodeURIComponent(slug)}`
    );
    return unwrap(res);
  },
};
