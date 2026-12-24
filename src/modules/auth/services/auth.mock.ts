import { ApiClientError } from '@/services/api/api-client';
import type { AuthUser } from '@/shared/types/api.types';
import type {
  ChangePasswordPayload,
  LoginPayload,
  LoginResponse,
} from '../types/auth.types';

const MOCK_USER_STORAGE_KEY = 'riwi_social_dev_mock_user';
const MOCK_TOKEN = 'dev-mock-jwt-token';

const MOCK_ACCOUNTS: Record<string, AuthUser> = {
  'provisional@riwi.io': {
    id: 'mock-provisional-1',
    fullName: 'Coder Provisional',
    email: 'provisional@riwi.io',
    role: 'CODER',
    tlArea: null,
    status: 'ACTIVE',
    cohortId: 'cohort-demo-1',
    academicGroupId: 'clan-tesla-1',
    avatarUrl: null,
    mustChangePassword: true,
  },
  'coder@riwi.io': {
    id: 'mock-coder-1',
    fullName: 'Coder Demo',
    email: 'coder@riwi.io',
    role: 'CODER',
    tlArea: null,
    status: 'ACTIVE',
    cohortId: 'cohort-demo-1',
    academicGroupId: 'clan-tesla-1',
    avatarUrl: null,
    mustChangePassword: false,
  },
  'graduate@riwi.io': {
    id: 'mock-graduate-1',
    fullName: 'Egresado Demo',
    email: 'graduate@riwi.io',
    role: 'GRADUATE',
    tlArea: null,
    status: 'ACTIVE',
    cohortId: 'cohort-demo-0',
    academicGroupId: null,
    avatarUrl: null,
    mustChangePassword: false,
  },
  'tl@riwi.io': {
    id: 'mock-tl-1',
    fullName: 'Team Leader DEV',
    email: 'tl@riwi.io',
    role: 'TL',
    tlArea: 'DEV',
    status: 'ACTIVE',
    cohortId: 'cohort-demo-1',
    academicGroupId: 'clan-tesla-1',
    avatarUrl: null,
    mustChangePassword: false,
  },
  'admin@riwi.io': {
    id: 'mock-admin-1',
    fullName: 'Admin Riwi',
    email: 'admin@riwi.io',
    role: 'ADMIN',
    tlArea: null,
    status: 'ACTIVE',
    cohortId: null,
    academicGroupId: null,
    avatarUrl: null,
    mustChangePassword: false,
  },
};

function delay(ms = 150): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function saveMockUser(user: AuthUser): void {
  if (typeof window !== 'undefined') {
    window.sessionStorage.setItem(MOCK_USER_STORAGE_KEY, JSON.stringify(user));
  }
}

function loadMockUser(): AuthUser | null {
  if (typeof window === 'undefined') return null;
  const raw = window.sessionStorage.getItem(MOCK_USER_STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

/**
 * Enables the local auth mock strictly in Vite dev mode when VITE_ENABLE_AUTH_MOCK=true.
 * Vite tree-shakes this module out of production builds via import.meta.env.DEV.
 */
export function isAuthMockEnabled(): boolean {
  return import.meta.env.DEV && import.meta.env.VITE_ENABLE_AUTH_MOCK === 'true';
}

export const authMock = {
  async login(payload: LoginPayload): Promise<LoginResponse> {
    await delay();
    const normalizedEmail = payload.email.trim().toLowerCase();
    const template = MOCK_ACCOUNTS[normalizedEmail] ?? {
      ...MOCK_ACCOUNTS['coder@riwi.io'],
      email: normalizedEmail,
    };
    const user: AuthUser = { ...template };
    saveMockUser(user);
    return { accessToken: MOCK_TOKEN, user };
  },

  async getMe(): Promise<AuthUser> {
    await delay(80);
    const user = loadMockUser();
    if (!user) {
      throw new ApiClientError(401, 'Sesión mock expirada o inexistente.');
    }
    return user;
  },

  async changePassword(payload: ChangePasswordPayload): Promise<void> {
    await delay();
    if (!payload.currentPassword || payload.newPassword === payload.currentPassword) {
      throw new ApiClientError(400, 'La nueva contraseña debe ser diferente a la actual.');
    }
    const user = loadMockUser();
    if (!user) {
      throw new ApiClientError(401, 'No hay sesión mock activa.');
    }
    saveMockUser({ ...user, mustChangePassword: false });
  },
};
