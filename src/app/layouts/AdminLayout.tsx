import { useEffect, useRef } from 'react';
import { Outlet } from 'react-router-dom';
import { AdminSidebar } from '@/modules/administration/components/shell/AdminSidebar';
import { AdminTopbar } from '@/modules/administration/components/shell/AdminTopbar';
import { useUiStore } from '@/store/ui.store';

/**
 * Administration shell: fixed sidebar on desktop, native `<dialog>` drawer on mobile
 * (same pattern as `MainLayout`), topbar and routed content. Only semantic tokens are used,
 * so light and dark themes work without extra classes.
 */
export function AdminLayout() {
  const isMobileDrawerOpen = useUiStore((s) => s.isMobileDrawerOpen);
  const openMobileDrawer = useUiStore((s) => s.openMobileDrawer);
  const closeMobileDrawer = useUiStore((s) => s.closeMobileDrawer);
  const drawerRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = drawerRef.current;
    if (!dialog) return;
    if (isMobileDrawerOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isMobileDrawerOpen && dialog.open) {
      dialog.close();
    }
  }, [isMobileDrawerOpen]);

  // Leaving the admin area while the drawer is open must not leave the store flag set.
  useEffect(() => closeMobileDrawer, [closeMobileDrawer]);

  // The drawer is `lg:hidden`, but a hidden modal `<dialog>` stays open and keeps the whole page
  // inert. Close it as soon as the viewport reaches the desktop breakpoint (Tailwind `lg` = 64rem).
  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 64rem)');
    const handleChange = (event: MediaQueryListEvent) => {
      if (event.matches) closeMobileDrawer();
    };
    desktop.addEventListener('change', handleChange);
    return () => desktop.removeEventListener('change', handleChange);
  }, [closeMobileDrawer]);

  return (
    <div className="min-h-dvh bg-app text-fg lg:grid lg:grid-cols-[272px_minmax(0,1fr)]">
      <aside className="hidden border-r border-subtle bg-surface lg:block">
        <div className="sticky top-0 h-dvh overflow-y-auto">
          <AdminSidebar />
        </div>
      </aside>

      <div className="flex min-w-0 flex-col">
        <AdminTopbar onOpenMenu={openMobileDrawer} isMenuOpen={isMobileDrawerOpen} />
        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>

      <dialog
        ref={drawerRef}
        id="admin-mobile-nav"
        aria-label="Menú de navegación administrativa"
        onClose={closeMobileDrawer}
        onClick={(event) => {
          if (event.target === drawerRef.current) closeMobileDrawer();
        }}
        className="riwi-drawer lg:hidden"
      >
        <div className="h-[100svh] w-[min(18rem,85dvw)] overflow-y-auto bg-surface shadow-xl">
          <AdminSidebar onNavigate={closeMobileDrawer} onClose={closeMobileDrawer} />
        </div>
      </dialog>
    </div>
  );
}
