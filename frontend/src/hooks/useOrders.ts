import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ordersApi, paymentsApi } from '@/api/orders.api';
import { queryKeys } from './queryKeys';
import { toast } from '@/store/uiStore';
import { getApiErrorMessage } from '@/api/client';
import type { PlaceOrderInput, VerifyPaymentInput } from '@/types/order';

export function useOrders(page = 1) {
  return useQuery({
    queryKey: queryKeys.orders.list(page),
    queryFn: () => ordersApi.list(page),
    staleTime: 60_000,
  });
}

export function useOrder(id: number | undefined) {
  return useQuery({
    queryKey: queryKeys.orders.detail(id ?? 0),
    queryFn: () => ordersApi.getById(id!),
    enabled: !!id,
    staleTime: 30_000,
  });
}

export function usePlaceOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: PlaceOrderInput) => ordersApi.placeOrder(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.cart });
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
    },
    onError: (err) => toast.error('Could not place order', getApiErrorMessage(err)),
  });
}

export function useCancelOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: number; reason?: string }) =>
      ordersApi.cancel(id, reason),
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.orders.detail(data.id), data);
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
      toast.info('Order cancelled');
    },
    onError: (err) => toast.error('Cancel failed', getApiErrorMessage(err)),
  });
}

export function useCreatePaymentOrder() {
  return useMutation({
    mutationFn: (orderId: number) => paymentsApi.createPaymentOrder({ orderId }),
    onError: (err) => toast.error('Payment init failed', getApiErrorMessage(err)),
  });
}

export function useVerifyPayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: VerifyPaymentInput) => paymentsApi.verifyPayment(input),
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.orders.detail(data.id), data);
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.cart });
    },
  });
}
