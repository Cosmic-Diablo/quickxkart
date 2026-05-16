import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { usersApi } from '@/api/users.api';
import { useAuthStore } from '@/store/authStore';
import { toast } from '@/store/uiStore';
import { queryKeys } from './queryKeys';
import { getApiErrorMessage } from '@/api/client';
import type { AddressInput, User } from '@/types/user';

export function useMe() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return useQuery({
    queryKey: queryKeys.user.me,
    queryFn: () => usersApi.getMe(),
    enabled: isAuthenticated,
    staleTime: 5 * 60_000,
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  const setUser = useAuthStore((s) => s.setUser);
  return useMutation({
    mutationFn: (input: Partial<Pick<User, 'name' | 'phone'>>) => usersApi.updateMe(input),
    onSuccess: (data) => {
      setUser(data);
      queryClient.setQueryData(queryKeys.user.me, data);
      toast.success('Profile updated');
    },
    onError: (err) => toast.error('Update failed', getApiErrorMessage(err)),
  });
}

export function useAddresses() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return useQuery({
    queryKey: queryKeys.user.addresses,
    queryFn: () => usersApi.listAddresses(),
    enabled: isAuthenticated,
    staleTime: 60_000,
  });
}

export function useCreateAddress() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: AddressInput) => usersApi.createAddress(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.user.addresses });
      toast.success('Address added');
    },
    onError: (err) => toast.error('Could not save address', getApiErrorMessage(err)),
  });
}

export function useUpdateAddress() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: Partial<AddressInput> }) =>
      usersApi.updateAddress(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.user.addresses });
      toast.success('Address updated');
    },
  });
}

export function useDeleteAddress() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => usersApi.deleteAddress(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.user.addresses });
      toast.info('Address removed');
    },
  });
}
