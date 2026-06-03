import { apiClient, unwrap, unwrapEnvelope } from './client';
import type { ApiSuccess, PaginationMeta } from '@/types/api';
import type { Order, OrderStatus, PaymentStatus } from '@/types/order';
import type { Product } from '@/types/product';
import type { Address, AddressInput, User, UserRole } from '@/types/user';

export interface AdminOrderListResult {
  items: Order[];
  pagination: PaginationMeta;
}

export interface AdminUserListResult {
  items: User[];
  pagination: PaginationMeta;
}

export interface ListUsersOptions {
  q?: string;
  role?: UserRole;
  page?: number;
  limit?: number;
}

export interface CreateUserInput {
  name: string;
  email: string;
  phone?: string | null;
  role?: UserRole;
  password: string;
  isVerified?: boolean;
}

export interface UpdateUserInput {
  name?: string;
  email?: string;
  phone?: string | null;
  role?: UserRole;
  isVerified?: boolean;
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

  // ── Users ────────────────────────────────────────────────────────────────
  async listUsers(opts: ListUsersOptions = {}): Promise<AdminUserListResult> {
    const res = await apiClient.get<ApiSuccess<User[]>>('/admin/users', {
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

  async createUser(payload: CreateUserInput): Promise<User> {
    const res = await apiClient.post<ApiSuccess<User>>('/admin/users', payload);
    return unwrap(res);
  },

  async updateUser(id: number, payload: UpdateUserInput): Promise<User> {
    const res = await apiClient.patch<ApiSuccess<User>>(`/admin/users/${id}`, payload);
    return unwrap(res);
  },

  async deleteUser(id: number): Promise<void> {
    await apiClient.delete(`/admin/users/${id}`);
  },

  /** Role-only toggle — kept for callers that just flip CUSTOMER↔ADMIN. */
  async updateUserRole(id: number, role: UserRole): Promise<User> {
    const res = await apiClient.patch<ApiSuccess<User>>(
      `/admin/users/${id}/role`,
      { role }
    );
    return unwrap(res);
  },

  // ── User addresses ─────────────────────────────────────────────────────────
  async listUserAddresses(userId: number): Promise<Address[]> {
    const res = await apiClient.get<ApiSuccess<Address[]>>(
      `/admin/users/${userId}/addresses`
    );
    return unwrap(res);
  },

  async createUserAddress(userId: number, payload: AddressInput): Promise<Address> {
    const res = await apiClient.post<ApiSuccess<Address>>(
      `/admin/users/${userId}/addresses`,
      payload
    );
    return unwrap(res);
  },

  async updateUserAddress(
    userId: number,
    addressId: number,
    payload: Partial<AddressInput>
  ): Promise<Address> {
    const res = await apiClient.patch<ApiSuccess<Address>>(
      `/admin/users/${userId}/addresses/${addressId}`,
      payload
    );
    return unwrap(res);
  },

  async deleteUserAddress(userId: number, addressId: number): Promise<void> {
    await apiClient.delete(`/admin/users/${userId}/addresses/${addressId}`);
  },

  /** Correct an order's shipping address in place. */
  async updateOrderAddress(
    orderId: number,
    addressPayload: Partial<AddressInput>
  ): Promise<Order> {
    const res = await apiClient.patch<ApiSuccess<Order>>(
      `/admin/orders/${orderId}/address`,
      addressPayload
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
