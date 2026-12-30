import { useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/auth.store';
import { useUiStore } from '@/store/ui.store';
import { authService } from '../services/auth.service';
import type { ChangePasswordPayload, LoginPayload } from '../types/auth.types';

export const AUTH_QUERY_KEYS = {
  me: ['auth', 'me'] as const,
};

/**
 * Hydrates the authenticated user profile from /auth/me when a session token exists.
 */
export function useAuthMe() {
  const accessToken = useAuthStore((s) => s.accessToken);
  const setUser = useAuthStore((s) => s.setUser);

  const query = useQuery({
    queryKey: AUTH_QUERY_KEYS.me,
    queryFn: authService.getMe,
    enabled: Boolean(accessToken),
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  useEffect(() => {
    if (query.data) {
      setUser(query.data);
    }
  }, [query.data, setUser]);

  return query;
}

/**
 * Performs credential login, stores JWT session, and redirects by password state.
 */
export function useLogin() {
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const setSession = useAuthStore((s) => s.setSession);

  return useMutation({
    mutationFn: (payload: LoginPayload) => authService.login(payload),
    onSuccess: ({ accessToken, mustChangePassword, user }) => {
      const resolvedMustChangePassword =
        user.mustChangePassword ?? mustChangePassword ?? false;
      const normalizedUser = {
        ...user,
        fullName: user.fullName || user.email,
        avatarUrl: user.avatarUrl ?? null,
        mustChangePassword: resolvedMustChangePassword,
      };

      setSession(accessToken, normalizedUser);
      queryClient.setQueryData(AUTH_QUERY_KEYS.me, normalizedUser);

      if (resolvedMustChangePassword) {
        navigate('/change-password', { replace: true });
        return;
      }

      const fromPath = (location.state as { from?: { pathname?: string } } | null)?.from
        ?.pathname;
      navigate(fromPath && fromPath !== '/login' ? fromPath : '/', { replace: true });
    },
  });
}

/**
 * Updates provisional or current password and clears the mustChangePassword flag.
 */
export function useChangePassword() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const showToast = useUiStore((s) => s.showToast);

  return useMutation({
    mutationFn: (payload: ChangePasswordPayload) => authService.changePassword(payload),
    onSuccess: () => {
      if (user) {
        setUser({ ...user, mustChangePassword: false });
      }
      void queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEYS.me });
      showToast('Contraseña actualizada correctamente.', 'success');
      navigate('/', { replace: true });
    },
  });
}

/**
 * Clears local session, query cache, and returns the user to /login.
 */
export function useLogout() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const clearSession = useAuthStore((s) => s.clearSession);

  return () => {
    clearSession();
    queryClient.clear();
    navigate('/login', { replace: true });
  };
}
