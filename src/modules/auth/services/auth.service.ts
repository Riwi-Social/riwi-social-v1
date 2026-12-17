import { apiClient } from '@/services/api/api-client';
import type { AuthUser } from '@/shared/types/api.types';
import type {
  ChangePasswordPayload,
  LoginPayload,
  LoginResponse,
} from '../types/auth.types';
import { authMock, isAuthMockEnabled } from './auth.mock';

export const authService = {
  login: (payload: LoginPayload) =>
    isAuthMockEnabled()
      ? authMock.login(payload)
      : apiClient.post<LoginResponse>('/auth/login', payload, { skipAuth: true }),

  getMe: () => (isAuthMockEnabled() ? authMock.getMe() : apiClient.get<AuthUser>('/auth/me')),

  changePassword: (payload: ChangePasswordPayload) =>
    isAuthMockEnabled()
      ? authMock.changePassword(payload)
      : apiClient.post<void>('/auth/change-password', payload),
};
