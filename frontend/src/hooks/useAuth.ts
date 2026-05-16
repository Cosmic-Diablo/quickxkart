import { useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { authApi } from '@/api/auth.api';
import { usersApi } from '@/api/users.api';
import { useAuthStore } from '@/store/authStore';
import { toast } from '@/store/uiStore';
import { queryKeys } from './queryKeys';
import { getApiErrorMessage } from '@/api/client';
import type { LoginInput, RegisterInput } from '@/types/auth';

/**
 * useAuth — consolidated hooks for login/register/logout/silent-restore.
 *
 * Silent restore behaviour: on mount, attempt `usersApi.getMe()`. If the
 * refresh cookie is valid the response interceptor will mint a fresh access
 * token transparently. If no cookie / cookie expired, the request 401s,
 * the interceptor calls onAuthFailure() → clearAuth() and we land in
 * the unauthenticated state (no redirect — that only happens on a protected
 * action).
 */

export function useSilentRestore(): void {
  const setAuth = useAuthStore((s) => s.setAuth);
  const clearAuth = useAuthStore((s) => s.clearAuth);
  const setHydrating = useAuthStore((s) => s.setHydrating);
  const queryClient = useQueryClient();

  useEffect(() => {
    let cancelled = false;
    setHydrating(true);

    (async () => {
      try {
        // POST /auth/refresh first to mint the access token, then GET /users/me.
        const { accessToken } = await authApi.refresh();
        const user = await usersApi.getMe();
        if (!cancelled) setAuth(accessToken, user);
      } catch {
        if (!cancelled) clearAuth();
      } finally {
        if (!cancelled) {
          setHydrating(false);
          // Refresh cart for the now-known auth state.
          queryClient.invalidateQueries({ queryKey: queryKeys.cart });
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [setAuth, clearAuth, setHydrating, queryClient]);
}

export function useLogin() {
  const setAuth = useAuthStore((s) => s.setAuth);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: LoginInput) => authApi.login(input),
    onSuccess: ({ user, accessToken }) => {
      setAuth(accessToken, user);
      toast.success('Welcome back', user.name);
      queryClient.invalidateQueries({ queryKey: queryKeys.cart });
    },
    onError: (err) => toast.error('Login failed', getApiErrorMessage(err)),
  });
}

export function useRegister() {
  const setAuth = useAuthStore((s) => s.setAuth);
  return useMutation({
    mutationFn: (input: RegisterInput) => authApi.register(input),
    onSuccess: ({ user, accessToken }) => {
      setAuth(accessToken, user);
      toast.success('Account created', `Welcome, ${user.name}`);
    },
    onError: (err) => toast.error('Registration failed', getApiErrorMessage(err)),
  });
}

export function useLogout() {
  const clearAuth = useAuthStore((s) => s.clearAuth);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => authApi.logout(),
    onSettled: () => {
      // Always clear local state, even if the server call fails — we still
      // want to drop the in-memory token. The HttpOnly cookie will expire
      // server-side on its own.
      clearAuth();
      queryClient.clear();
    },
    onSuccess: () => toast.info('Signed out'),
  });
}
