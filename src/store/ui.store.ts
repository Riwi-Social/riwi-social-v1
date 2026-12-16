import { create } from 'zustand';

export type ToastVariant = 'info' | 'success' | 'warning' | 'error';

export interface ToastMessage {
  id: string;
  message: string;
  variant: ToastVariant;
}

interface UiState {
  isMobileDrawerOpen: boolean;
  toast: ToastMessage | null;
  openMobileDrawer: () => void;
  closeMobileDrawer: () => void;
  showToast: (message: string, variant?: ToastVariant) => void;
  clearToast: () => void;
}

export const useUiStore = create<UiState>((set) => ({
  isMobileDrawerOpen: false,
  toast: null,
  openMobileDrawer: () => set({ isMobileDrawerOpen: true }),
  closeMobileDrawer: () => set({ isMobileDrawerOpen: false }),
  showToast: (message, variant = 'info') =>
    set({ toast: { id: crypto.randomUUID(), message, variant } }),
  clearToast: () => set({ toast: null }),
}));
