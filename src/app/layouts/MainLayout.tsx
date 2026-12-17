import { useEffect, useRef } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
  Bell,
  FolderKanban,
  Home,
  LogOut,
  Menu,
  MessageSquare,
  Shield,
  User,
  Users,
  X,
} from 'lucide-react';
import { Avatar, Badge, RiwiLogo, ThemeToggle } from '@/components/ui';
import { useLogout } from '@/modules/auth/hooks/useAuth';
import { useAuthStore } from '@/store/auth.store';
import { useUiStore } from '@/store/ui.store';

interface NavItem {
  to: string;
  label: string;
  icon: typeof Home;
  hideForGraduate?: boolean;
  adminOrTlOnly?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Inicio', icon: Home },
  { to: '/coders', label: 'Explorar Coders', icon: Users, hideForGraduate: true },
  { to: '/projects', label: 'Proyectos', icon: FolderKanban, hideForGraduate: true },
  { to: '/messages', label: 'Mensajes', icon: MessageSquare },
  { to: '/notifications', label: 'Notificaciones', icon: Bell },
  { to: '/profile', label: 'Mi Perfil', icon: User },
  { to: '/admin', label: 'Administración', icon: Shield, adminOrTlOnly: true },
];

/**
 * Primary Mobile-First 3-column application layout (RNF-01) using semantic Light/Dark tokens.
 */
export function MainLayout() {
  const user = useAuthStore((s) => s.user);
  const logout = useLogout();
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

  const visibleNavItems = NAV_ITEMS.filter((item) => {
    if (item.hideForGraduate && user?.role === 'GRADUATE') return false;
    if (item.adminOrTlOnly && user?.role !== 'ADMIN' && user?.role !== 'TL') return false;
    return true;
  });

  const renderNavLinks = (onNavigate?: () => void) => (
    <ul className="space-y-1">
      {visibleNavItems.map(({ to, label, icon: Icon }) => (
        <li key={to}>
          <NavLink
            to={to}
            end={to === '/'}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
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

  const renderUserCard = (compact = false) =>
    user ? (
      <div className="flex items-center justify-between gap-2.5 rounded-xl border border-subtle bg-muted/60 p-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <Avatar src={user.avatarUrl} name={user.fullName} size="sm" online />
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-fg">{user.fullName}</p>
            <Badge variant="primary" className="mt-0.5 px-1.5 py-0 text-[10px]">
              {user.tlArea ? `${user.role} · ${user.tlArea}` : user.role}
            </Badge>
          </div>
        </div>
        {!compact ? (
          <button
            type="button"
            onClick={logout}
            aria-label="Cerrar sesión"
            title="Cerrar sesión"
            className="shrink-0 rounded-lg p-1.5 text-fg-muted transition hover:bg-surface hover:text-status-danger focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-riwi-primary"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : null}
      </div>
    ) : null;

  return (
    <div className="min-h-dvh bg-app text-fg">
      {/* Mobile Top Bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-subtle bg-surface/95 px-4 py-2.5 backdrop-blur lg:hidden">
        <button
          type="button"
          onClick={openMobileDrawer}
          aria-label="Abrir menú de navegación"
          aria-expanded={isMobileDrawerOpen}
          aria-controls="mobile-nav-drawer"
          className="rounded-xl p-2 text-fg-secondary transition hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-riwi-primary"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>

        <NavLink to="/" aria-label="Ir al inicio" className="flex items-center">
          <RiwiLogo size="sm" />
        </NavLink>

        <div className="flex items-center gap-1.5">
          <ThemeToggle />
          <NavLink
            to="/notifications"
            aria-label="Notificaciones"
            className="rounded-xl p-2 text-fg-secondary transition hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-riwi-primary"
          >
            <Bell className="h-5 w-5" aria-hidden="true" />
          </NavLink>
        </div>
      </header>

      {/* Native <dialog> Mobile Drawer */}
      <dialog
        ref={drawerRef}
        id="mobile-nav-drawer"
        aria-label="Menú de navegación"
        onClose={closeMobileDrawer}
        onClick={(e) => {
          if (e.target === drawerRef.current) {
            closeMobileDrawer();
          }
        }}
        className="riwi-drawer lg:hidden"
      >
        <nav className="flex h-[100svh] w-[min(18.5rem,82dvw)] flex-col justify-between border-r border-subtle bg-surface p-4 text-fg shadow-xl">
          <div className="space-y-5 overflow-y-auto">
            <div className="flex items-center justify-between gap-2">
              <RiwiLogo size="sm" />
              <button
                type="button"
                onClick={closeMobileDrawer}
                aria-label="Cerrar menú"
                autoFocus
                className="rounded-xl p-2 text-fg-secondary transition hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-riwi-primary"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {renderUserCard(true)}
            {renderNavLinks(closeMobileDrawer)}
          </div>

          <div className="space-y-3 border-t border-subtle pt-4">
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-semibold text-fg-muted">Apariencia</span>
              <ThemeToggle showLabel />
            </div>
            <button
              type="button"
              onClick={() => {
                closeMobileDrawer();
                logout();
              }}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-subtle bg-muted/60 px-3.5 py-2.5 text-sm font-semibold text-status-danger transition hover:bg-status-danger-soft"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>Cerrar sesión</span>
            </button>
          </div>
        </nav>
      </dialog>

      {/* 3-Column Desktop Layout (RNF-01) */}
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-4 pb-24 lg:grid-cols-[252px_minmax(0,1fr)_288px] lg:py-6 lg:pb-8">
        {/* Left Navigation Column */}
        <aside className="hidden lg:block">
          <div className="sticky top-6 flex flex-col gap-5 rounded-2xl border border-subtle bg-surface p-4 shadow-xs">
            <div className="flex items-center justify-between gap-2 px-1">
              <NavLink to="/" aria-label="Ir al inicio">
                <RiwiLogo size="sm" showTagline />
              </NavLink>
            </div>

            <nav aria-label="Navegación principal">{renderNavLinks()}</nav>

            <div className="space-y-3 border-t border-subtle pt-4">
              <div className="flex items-center justify-between px-1">
                <span className="text-xs font-semibold text-fg-muted">Tema</span>
                <ThemeToggle />
              </div>
              {renderUserCard()}
            </div>
          </div>
        </aside>

        {/* Center Main Content Column */}
        <main className="min-w-0">
          <Outlet />
        </main>

        {/* Right Contextual Widgets Column */}
        <aside className="hidden lg:block">
          <div className="sticky top-6 space-y-4">
            <section className="rounded-2xl border border-subtle bg-surface p-4 shadow-xs">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-fg">Proyectos con vacantes</h2>
                <Badge variant="accent">PI</Badge>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-fg-muted">
                Aquí aparecerán los Proyectos Integradores abiertos de tu cohorte.
              </p>
            </section>
            <section className="rounded-2xl border border-subtle bg-surface p-4 shadow-xs">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-fg">Actividad del clan</h2>
                <Badge variant="primary">TL</Badge>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-fg-muted">
                Recordatorios de entrega y avisos fijados por tus Team Leaders.
              </p>
            </section>
          </div>
        </aside>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Navegación inferior"
        className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-subtle bg-surface/95 px-2 py-2 backdrop-blur lg:hidden"
      >
        {visibleNavItems.slice(0, 5).map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            aria-label={label}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 rounded-xl px-2.5 py-1 text-[11px] font-semibold transition ${
                isActive ? 'text-riwi-primary' : 'text-fg-muted hover:text-fg'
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
