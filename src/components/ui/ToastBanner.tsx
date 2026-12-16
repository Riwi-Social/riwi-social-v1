import { useEffect } from 'react';
import { X } from 'lucide-react';
import { useUiStore, type ToastVariant } from '@/store/ui.store';

const VARIANT_CLASSES: Record<ToastVariant, string> = {
  info: 'border-subtle bg-elevated text-fg',
  success: 'border-status-success/30 bg-status-success-soft text-status-success',
  warning: 'border-status-warning/30 bg-status-warning-soft text-status-warning',
  error: 'border-status-danger/30 bg-status-danger-soft text-status-danger',
};

export function ToastBanner() {
  const toast = useUiStore((s) => s.toast);
  const clearToast = useUiStore((s) => s.clearToast);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(clearToast, 5000);
    return () => window.clearTimeout(timer);
  }, [toast, clearToast]);

  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed right-4 bottom-20 z-50 flex max-w-sm items-center gap-3 rounded-xl border px-4 py-3 text-sm shadow-lg lg:bottom-4 ${VARIANT_CLASSES[toast.variant]}`}
    >
      <span className="flex-1">{toast.message}</span>
      <button
        type="button"
        onClick={clearToast}
        aria-label="Cerrar notificación"
        className="rounded-md p-1 opacity-70 transition hover:opacity-100"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
