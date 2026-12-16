import { useEffect, useRef } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
  Bell,
  FolderKanban,
  Home,
  Menu,
  MessageSquare,
  Shield,
  User,
  Users,
  X,
} from 'lucide-react';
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

export function MainLayout() {
  const user = useAuthStore((s) => s.user);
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
              `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                isActive
                  ? 'bg-riwi-primary/10 text-riwi-primary'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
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
    <div className="min-h-dvh bg-slate-50 text-slate-900">
      {/* Mobile Top Bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
        <button
          type="button"
          onClick={openMobileDrawer}
          aria-label="Abrir menú de navegación"
          aria-expanded={isMobileDrawerOpen}
          aria-controls="mobile-nav-drawer"
          className="rounded-lg p-2 text-slate-700 hover:bg-slate-100"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>
        <span className="text-base font-bold tracking-tight text-riwi-dark">Riwi Social</span>
        <NavLink
          to="/notifications"
          aria-label="Notificaciones"
          className="rounded-lg p-2 text-slate-700 hover:bg-slate-100"
        >
          <Bell className="h-5 w-5" aria-hidden="true" />
        </NavLink>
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
        <nav className="flex h-[100svh] w-[min(18rem,80dvw)] flex-col bg-white p-4 shadow-xl">
          <div className="mb-6 flex items-center justify-between">
            <span className="text-lg font-bold text-riwi-dark">Riwi Social</span>
            <button
              type="button"
              onClick={closeMobileDrawer}
              aria-label="Cerrar menú"
              autoFocus
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
          {renderNavLinks(closeMobileDrawer)}
        </nav>
      </dialog>

      {/* 3-Column Desktop Layout (RNF-01) */}
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-4 pb-20 lg:grid-cols-[240px_minmax(0,1fr)_280px] lg:py-6 lg:pb-6">
        {/* Left Navigation Column */}
        <aside className="hidden lg:block">
          <div className="sticky top-6 space-y-6 rounded-2xl border border-slate-200 bg-white p-4">
            <div className="px-2">
              <p className="text-lg font-bold tracking-tight text-riwi-dark">Riwi Social</p>
              <p className="text-xs text-slate-500">Comunidad Académica</p>
            </div>
            <nav aria-label="Navegación principal">{renderNavLinks()}</nav>
          </div>
        </aside>

        {/* Center Main Content Column */}
        <main className="min-w-0">
          <Outlet />
        </main>

        {/* Right Contextual Widgets Column */}
        <aside className="hidden lg:block">
          <div className="sticky top-6 space-y-4">
            <section className="rounded-2xl border border-slate-200 bg-white p-4">
              <h2 className="text-sm font-semibold text-slate-900">Proyectos con vacantes</h2>
              <p className="mt-2 text-xs text-slate-500">
                Aquí aparecerán los Proyectos Integradores abiertos de tu cohorte.
              </p>
            </section>
            <section className="rounded-2xl border border-slate-200 bg-white p-4">
              <h2 className="text-sm font-semibold text-slate-900">Actividad del clan</h2>
              <p className="mt-2 text-xs text-slate-500">
                Recordatorios de entrega y avisos fijados por tus Team Leaders.
              </p>
            </section>
          </div>
        </aside>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Navegación inferior"
        className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-slate-200 bg-white px-2 py-2 lg:hidden"
      >
        {visibleNavItems.slice(0, 5).map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            aria-label={label}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 rounded-lg px-2 py-1 text-[11px] font-medium ${
                isActive ? 'text-riwi-primary' : 'text-slate-500'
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
