
import { useEffect, useRef } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  Bell,
  FolderKanban,
  Home,
  Menu,
  MessageSquare,
  Plus,
  Search,
  Shield,
  User,
  Users,
  X,
} from 'lucide-react';

import { Avatar } from '@/components/ui';
import { useAuthStore } from '@/store/auth.store';
import { useUiStore } from '@/store/ui.store';

interface NavItem {
  to: string;
  label: string;
  icon: typeof Home;
  hideForGraduate?: boolean;
  adminOrTlOnly?: boolean;
  /** Shown as an icon in the desktop top bar instead of the sidebar. */
  headerAction?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Inicio', icon: Home },
  { to: '/coders', label: 'Explorar coders', icon: Users, hideForGraduate: true },
  { to: '/projects', label: 'Proyectos', icon: FolderKanban, hideForGraduate: true },
  { to: '/messages', label: 'Mensajes', icon: MessageSquare, headerAction: true },
  { to: '/notifications', label: 'Notificaciones', icon: Bell, headerAction: true },
  { to: '/profile', label: 'Mi Perfil', icon: User },
  { to: '/admin', label: 'Administración', icon: Shield, adminOrTlOnly: true },
];

/**
 * Main application layout with responsive navigation.
 */
export function MainLayout() {
  const user = useAuthStore((state) => state.user);

  const isMobileDrawerOpen = useUiStore((state) => state.isMobileDrawerOpen);
  const openMobileDrawer = useUiStore((state) => state.openMobileDrawer);
  const closeMobileDrawer = useUiStore((state) => state.closeMobileDrawer);

  const drawerRef = useRef<HTMLDialogElement | null>(null);

  const { pathname } = useLocation();
  const isProfileRoute = pathname === '/profile' || pathname.startsWith('/profile/');

  useEffect(() => {
    const dialog = drawerRef.current;

    if (!dialog) return;

    if (isMobileDrawerOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isMobileDrawerOpen && dialog.open) {
      dialog.close();
    }
  }, [isMobileDrawerOpen]);

  const visibleNavItems = NAV_ITEMS.filter((item) => {
    if (item.hideForGraduate && user?.role === 'GRADUATE') {
      return false;
    }

    if (
      item.adminOrTlOnly &&
      user?.role !== 'ADMIN' &&
      user?.role !== 'TL'
    ) {
      return false;
    }

    return true;
  });

  const renderNavLinks = (onNavigate?: () => void, desktop = false) => (
    <ul className="space-y-1">
      {visibleNavItems
        .filter((item) => !(desktop && item.headerAction))
        .map(({ to, label, icon: Icon }) => (
        <li key={to}>
          <NavLink
            to={to}
            end={to === '/'}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex h-11 items-center gap-3 rounded-xl px-3.5 text-xs font-semibold transition ${
                isActive
                  ? 'bg-riwi-soft text-riwi-primary'
                  : 'text-fg-secondary hover:bg-muted hover:text-fg'
              }`
            }
          >
            <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        </li>
      ))}
    </ul>
  );

  return (
    <div className="min-h-dvh bg-app text-fg">
      {/* Mobile Top Bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-subtle bg-surface/95 px-4 py-3 backdrop-blur lg:hidden">
        <button
          type="button"
          onClick={openMobileDrawer}
          aria-label="Open navigation menu"
          aria-expanded={isMobileDrawerOpen}
          aria-controls="mobile-nav-drawer"
          className="rounded-xl p-2 text-fg-secondary transition hover:bg-muted"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>

        <span className="text-base font-bold tracking-tight text-riwi-dark">
          Riwi Social
        </span>

        <NavLink
          to="/notifications"
          aria-label="Notifications"
          className="rounded-xl p-2 text-fg-secondary transition hover:bg-muted"
        >
          <Bell className="h-5 w-5" aria-hidden="true" />
        </NavLink>
      </header>

      {/* Mobile Navigation Drawer */}
      <dialog
        ref={drawerRef}
        id="mobile-nav-drawer"
        aria-label="Navigation menu"
        onClose={closeMobileDrawer}
        onClick={(event) => {
          if (event.target === drawerRef.current) {
            closeMobileDrawer();
          }
        }}
        className="riwi-drawer lg:hidden"
      >
        <nav className="flex h-[100svh] w-[min(18rem,80dvw)] flex-col border-r border-subtle bg-surface p-4 shadow-xl">
          <div className="mb-6 flex items-center justify-between">
            <span className="text-lg font-bold text-riwi-dark">
              Riwi Social
            </span>

            <button
              type="button"
              onClick={closeMobileDrawer}
              aria-label="Close navigation menu"
              autoFocus
              className="rounded-xl p-2 text-fg-secondary transition hover:bg-muted"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          {renderNavLinks(closeMobileDrawer)}
        </nav>
      </dialog>

      {/* Desktop Top Bar */}
      <header className="sticky top-0 z-30 hidden border-b border-subtle bg-surface/95 backdrop-blur lg:block">
        <div className="mx-auto flex h-[72px] max-w-[1400px] items-center gap-8 px-6">
          <NavLink to="/" aria-label="Riwi Social" className="flex w-[190px] shrink-0 items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-riwi-primary text-base font-bold text-white">
              R
            </span>
            <span className="flex flex-col leading-none">
              <span className="text-lg font-bold tracking-tight text-riwi-primary">
                riwi<span className="text-riwi-dark">social</span>
              </span>
              <span className="mt-1 text-[8px] font-semibold tracking-[0.2em] text-fg-muted uppercase">
                Conecta · Crea · Crece
              </span>
            </span>
          </NavLink>

          <label className="relative flex h-11 max-w-xl flex-1 items-center">
            <Search className="pointer-events-none absolute left-4 h-4 w-4 text-fg-muted" aria-hidden="true" />
            <input
              type="search"
              placeholder="Busca coders, proyectos o publicaciones..."
              aria-label="Buscar"
              className="h-full w-full rounded-xl border border-subtle bg-app pr-4 pl-11 text-xs text-fg placeholder:text-fg-muted transition focus:border-riwi-primary focus:outline-none focus:ring-2 focus:ring-riwi-primary/25"
            />
          </label>

          <div className="ml-auto flex items-center gap-5">
            <NavLink
              to="/notifications"
              aria-label="Notificaciones"
              className="relative rounded-xl p-2 text-fg-secondary transition hover:bg-muted"
            >
              <Bell className="h-5 w-5" aria-hidden="true" />
            </NavLink>
            <NavLink
              to="/messages"
              aria-label="Mensajes"
              className="relative rounded-xl p-2 text-fg-secondary transition hover:bg-muted"
            >
              <MessageSquare className="h-5 w-5" aria-hidden="true" />
            </NavLink>

            <NavLink to="/profile" className="flex items-center gap-3">
              <Avatar
                src={user?.avatarUrl}
                name={user?.fullName ?? 'Usuario'}
                size="md"
                online
              />
              <span className="flex flex-col leading-tight">
                <span className="text-xs font-semibold text-fg">
                  {user?.fullName ?? 'Usuario'}
                </span>
                <span className="text-[10px] text-fg-muted">{user?.role ?? ''}</span>
              </span>
            </NavLink>
          </div>
        </div>
      </header>

      {/* Main Application Layout */}
      <div
        className={`mx-auto grid max-w-[1400px] grid-cols-1 gap-7 px-4 py-4 pb-20 lg:px-6 lg:py-6 lg:pb-6 ${
          isProfileRoute
            ? 'lg:grid-cols-[190px_minmax(0,1fr)]'
            : 'lg:grid-cols-[190px_minmax(0,1fr)_280px]'
        }`}
      >
        {/* Left Navigation Column */}
        <aside className="hidden lg:block">
          <div className="sticky top-24 space-y-8">
            <nav aria-label="Main navigation">
              {renderNavLinks(undefined, true)}
            </nav>

            <NavLink
              to="/"
              className="flex h-11 items-center justify-center gap-2 rounded-xl bg-riwi-primary text-xs font-semibold text-white shadow-sm transition hover:bg-riwi-primary-hover"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Crear publicación
            </NavLink>

            <footer className="rounded-xl border border-subtle bg-surface p-3.5 text-[10px] leading-5 text-fg-muted">
              <p>Riwi Social · Comunidad</p>
              <p>Privacidad · Ayuda · © 2025</p>
            </footer>
          </div>
        </aside>

        {/* Center Main Content Column */}
        <main className="min-w-0">
          <Outlet />
        </main>

        {/* Right Contextual Widgets Column */}
        {!isProfileRoute && (
          <aside className="hidden lg:block">
            <div className="sticky top-6 space-y-4">
              <section className="rounded-2xl border border-subtle bg-surface p-4">
                <h2 className="text-sm font-semibold text-fg">
                  Proyectos con vacantes
                </h2>

                <p className="mt-2 text-xs text-fg-muted">
                  Aquí aparecerán los Proyectos Integradores abiertos de tu cohorte.
                </p>
              </section>

              <section className="rounded-2xl border border-subtle bg-surface p-4">
                <h2 className="text-sm font-semibold text-fg">
                  Actividad del clan
                </h2>

                <p className="mt-2 text-xs text-fg-muted">
                  Recordatorios de entrega y avisos fijados por tus Team Leaders.
                </p>
              </section>
            </div>
          </aside>
        )}
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Bottom navigation"
        className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-subtle bg-surface px-2 py-2 lg:hidden"
      >
        {visibleNavItems.slice(0, 5).map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            aria-label={label}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 rounded-xl px-2 py-1 text-[11px] font-medium transition ${
                isActive
                  ? 'text-riwi-primary'
                  : 'text-fg-muted hover:text-fg'
              }`
            }
          >
            <Icon className="h-5 w-5" aria-hidden="true" />
            <span className="max-w-14 truncate">{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
