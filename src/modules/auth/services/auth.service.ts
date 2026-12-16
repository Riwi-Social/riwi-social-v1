import { apiClient } from '@/services/api/api-client';
import type { AuthUser } from '@/shared/types/api.types';
import type {
  ChangePasswordPayload,
  LoginPayload,
  LoginResponse,
} from '../types/auth.types';

export const authService = {
  login: (payload: LoginPayload) =>
    apiClient.post<LoginResponse>('/auth/login', payload, { skipAuth: true }),

  getMe: () => apiClient.get<AuthUser>('/auth/me'),

  changePassword: (payload: ChangePasswordPayload) =>
    apiClient.post<void>('/auth/change-password', payload),
};
