import { useEffect, useRef } from 'react';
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
  const toastRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(clearToast, 5000);
    return () => window.clearTimeout(timer);
  }, [toast, clearToast]);

  // A modal `<dialog>` (opened with `showModal()`) lives in the browser's top layer, which
  // paints above any `z-index`. A `manual` popover is promoted to the same top layer, where
  // stacking follows the order of insertion, so showing it after the dialog keeps it on top.
  // Hiding first and showing again re-inserts it, so a new toast also rises above dialogs
  // opened after the previous one.
  useEffect(() => {
    const element = toastRef.current;
    if (!toast || !element || typeof element.showPopover !== 'function') return;
    if (element.matches(':popover-open')) element.hidePopover();
    element.showPopover();
  }, [toast]);

  if (!toast) return null;

  return (
    <div
      ref={toastRef}
      popover="manual"
      role="status"
      aria-live="polite"
      // `flex` would override the UA `display: none` of a closed popover, so it is restored with
      // `:not(:popover-open)`. Browsers without the Popover API drop that rule (invalid selector)
      // and fall back to plain `fixed` + `z-50`.
      className={`fixed inset-auto right-4 bottom-20 z-50 m-0 flex max-w-sm items-center gap-3 overflow-visible rounded-xl border px-4 py-3 text-sm shadow-lg lg:bottom-4 [&:not(:popover-open)]:hidden ${VARIANT_CLASSES[toast.variant]}`}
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
