import { create } from 'zustand';

export type ToastVariant = 'info' | 'success' | 'warning' | 'error';
export type ThemeMode = 'light' | 'dark';

const THEME_STORAGE_KEY = 'riwi-theme';

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
  if (stored === 'light' || stored === 'dark') return stored;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function applyThemeToDocument(theme: ThemeMode): void {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle('dark', theme === 'dark');
  window.localStorage.setItem(THEME_STORAGE_KEY, theme);
}

const initialTheme = getInitialTheme();
applyThemeToDocument(initialTheme);

export interface ToastMessage {
  id: string;
  message: string;
  variant: ToastVariant;
}

interface UiState {
  theme: ThemeMode;
  isMobileDrawerOpen: boolean;
  toast: ToastMessage | null;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  openMobileDrawer: () => void;
  closeMobileDrawer: () => void;
  showToast: (message: string, variant?: ToastVariant) => void;
  clearToast: () => void;
}

export const useUiStore = create<UiState>((set, get) => ({
  theme: initialTheme,
  isMobileDrawerOpen: false,
  toast: null,
  setTheme: (theme) => {
    applyThemeToDocument(theme);
    set({ theme });
  },
  toggleTheme: () => {
    const nextTheme: ThemeMode = get().theme === 'dark' ? 'light' : 'dark';
    applyThemeToDocument(nextTheme);
    set({ theme: nextTheme });
  },
  openMobileDrawer: () => set({ isMobileDrawerOpen: true }),
  closeMobileDrawer: () => set({ isMobileDrawerOpen: false }),
  showToast: (message, variant = 'info') =>
    set({ toast: { id: crypto.randomUUID(), message, variant } }),
  clearToast: () => set({ toast: null }),
}));
