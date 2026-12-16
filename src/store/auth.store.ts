import { create } from 'zustand';
import type { AuthUser } from '@/shared/types/api.types';

const TOKEN_STORAGE_KEY = 'riwi_social_access_token';

interface AuthState {
  accessToken: string | null;
  user: AuthUser | null;
  isAuthenticated: boolean;
  setSession: (accessToken: string, user: AuthUser) => void;
  setUser: (user: AuthUser) => void;
  clearSession: () => void;
}

const initialToken =
  typeof window !== 'undefined' ? window.sessionStorage.getItem(TOKEN_STORAGE_KEY) : null;

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: initialToken,
  user: null,
  isAuthenticated: Boolean(initialToken),
  setSession: (accessToken, user) => {
    if (typeof window !== 'undefined') {
      window.sessionStorage.setItem(TOKEN_STORAGE_KEY, accessToken);
    }
    set({ accessToken, user, isAuthenticated: true });
  },
  setUser: (user) => set({ user, isAuthenticated: true }),
  clearSession: () => {
    if (typeof window !== 'undefined') {
      window.sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    }
    set({ accessToken: null, user: null, isAuthenticated: false });
  },
}));
