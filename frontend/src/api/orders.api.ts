import { apiClient, unwrap, unwrapEnvelope } from './client';
import type { ApiSuccess, PaginationMeta } from '@/types/api';
import type {
  Order,
  PlaceOrderInput,
  CreatePaymentOrderInput,
  CreatePaymentOrderResponse,
  VerifyPaymentInput,
} from '@/types/order';

export interface OrderListResult {
  items: Order[];
  pagination: PaginationMeta;
}

export const ordersApi = {
  async placeOrder(input: PlaceOrderInput): Promise<Order> {
    const res = await apiClient.post<ApiSuccess<Order>>('/orders', input);
    return unwrap(res);
  },

  async list(page = 1, limit = 10): Promise<OrderListResult> {
    const res = await apiClient.get<ApiSuccess<Order[]>>('/orders', {
      params: { page, limit },
    });
    const env = unwrapEnvelope(res);
    return {
      items: env.data,
      pagination: env.pagination ?? {
        page,
        limit,
        total: env.data.length,
        totalPages: 1,
        nextPage: null,
      },
    };
  },

  async getById(id: number): Promise<Order> {
    const res = await apiClient.get<ApiSuccess<Order>>(`/orders/${id}`);
    return unwrap(res);
  },

  async cancel(id: number, reason?: string): Promise<Order> {
    const res = await apiClient.patch<ApiSuccess<Order>>(`/orders/${id}/cancel`, {
      reason,
    });
    return unwrap(res);
  },
};

export const paymentsApi = {
  async createPaymentOrder(
    input: CreatePaymentOrderInput
  ): Promise<CreatePaymentOrderResponse> {
    const res = await apiClient.post<ApiSuccess<CreatePaymentOrderResponse>>(
      '/payments/create-order',
      input
    );
    return unwrap(res);
  },

  async verifyPayment(input: VerifyPaymentInput): Promise<Order> {
    const res = await apiClient.post<ApiSuccess<Order>>('/payments/verify', input);
    return unwrap(res);
  },

  async getStatus(orderId: number): Promise<{ status: string }> {
    const res = await apiClient.get<ApiSuccess<{ status: string }>>(
      `/payments/orders/${orderId}/status`
    );
    return unwrap(res);
  },
};
