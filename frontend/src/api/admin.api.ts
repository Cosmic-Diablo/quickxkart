import { apiClient, unwrap, unwrapEnvelope } from './client';
import type { ApiSuccess, PaginationMeta } from '@/types/api';
import type { Order, OrderStatus, PaymentStatus } from '@/types/order';
import type { Product } from '@/types/product';
import type { User, UserRole } from '@/types/user';

export interface AdminOrderListResult {
  items: Order[];
  pagination: PaginationMeta;
}

export interface DashboardStats {
  totals: {
    orders: number;
    revenue: number; // paise
    customers: number;
    products: number;
  };
  today: {
    orders: number;
    revenue: number;
  };
  weekly: {
    orders: number;
    revenue: number;
  };
  pending: {
    orders: number;
  };
  recentOrders: Order[];
  lowStockCount: number;
}

export interface UpdateOrderStatusInput {
  status: OrderStatus;
  notes?: string;
  trackingNumber?: string;
  trackingUrl?: string;
  cancellationReason?: string;
}

export const adminApi = {
  async dashboardStats(): Promise<DashboardStats> {
    const res = await apiClient.get<ApiSuccess<DashboardStats>>(
      '/admin/dashboard/stats'
    );
    return unwrap(res);
  },

  async listOrders(opts: {
    page?: number;
    limit?: number;
    status?: OrderStatus;
  } = {}): Promise<AdminOrderListResult> {
    const res = await apiClient.get<ApiSuccess<Order[]>>('/admin/orders', {
      params: opts,
    });
    const env = unwrapEnvelope(res);
    return {
      items: env.data,
      pagination: env.pagination ?? {
        page: opts.page ?? 1,
        limit: opts.limit ?? env.data.length,
        total: env.data.length,
        totalPages: 1,
        nextPage: null,
      },
    };
  },

  async updateOrderStatus(
    id: number,
    input: UpdateOrderStatusInput
  ): Promise<Order> {
    const res = await apiClient.patch<ApiSuccess<Order>>(
      `/admin/orders/${id}/status`,
      input
    );
    return unwrap(res);
  },

  /** Independent payment axis — mark an order Paid/Unpaid out of sequence. */
  async updateOrderPayment(id: number, paymentStatus: PaymentStatus): Promise<Order> {
    const res = await apiClient.patch<ApiSuccess<Order>>(
      `/admin/orders/${id}/payment`,
      { paymentStatus }
    );
    return unwrap(res);
  },

  async lowStockProducts(): Promise<Product[]> {
    const res = await apiClient.get<ApiSuccess<Product[]>>(
      '/admin/products/low-stock'
    );
    return unwrap(res);
  },

  async listUsers(): Promise<User[]> {
    const res = await apiClient.get<ApiSuccess<User[]>>('/admin/users');
    return unwrap(res);
  },

  async updateUserRole(id: number, role: UserRole): Promise<User> {
    const res = await apiClient.patch<ApiSuccess<User>>(
      `/admin/users/${id}/role`,
      { role }
    );
    return unwrap(res);
  },

  // Product CRUD (admin)
  async createProduct(input: Partial<Product>): Promise<Product> {
    const res = await apiClient.post<ApiSuccess<Product>>('/products', input);
    return unwrap(res);
  },

  async updateProduct(id: number, input: Partial<Product>): Promise<Product> {
    const res = await apiClient.patch<ApiSuccess<Product>>(`/products/${id}`, input);
    return unwrap(res);
  },

  async deleteProduct(id: number): Promise<void> {
    await apiClient.delete(`/products/${id}`);
  },
};
