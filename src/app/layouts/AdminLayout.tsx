import { NavLink, Outlet } from 'react-router-dom';
import {
  ArrowLeft,
  Briefcase,
  GraduationCap,
  LogOut,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { RiwiLogo, ThemeToggle } from '@/components/ui';
import { useLogout } from '@/modules/auth/hooks/useAuth';
import { NotificationsBell } from '@/modules/notifications/components/NotificationsBell';
import { useAuthStore } from '@/store/auth.store';

const ADMIN_ITEMS = [
  { to: '/admin', label: 'Gestión Académica', icon: GraduationCap, end: true },
  { to: '/admin/users', label: 'Usuarios y CSV', icon: Users, adminOnly: true },
  { to: '/admin/moderation', label: 'Moderación IA', icon: ShieldAlert },
  { to: '/admin/employability', label: 'Talento y Shortlists', icon: Briefcase },
];

/**
 * Mobile-First administration and Team Leader supervision layout using semantic Light/Dark tokens.
 */
export function AdminLayout() {
  const logout = useLogout();
  const role = useAuthStore((s) => s.user?.role);
  const visibleItems = ADMIN_ITEMS.filter((item) => !item.adminOnly || role === 'ADMIN');

  return (
    <div className="min-h-dvh bg-app text-fg lg:grid lg:grid-cols-[272px_minmax(0,1fr)]">
      <aside className="flex flex-col justify-between border-b border-subtle bg-surface p-4 lg:sticky lg:top-0 lg:h-dvh lg:border-r lg:border-b-0">
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-2">
            <div className="space-y-1">
              <RiwiLogo size="sm" />
              <p className="text-xs font-semibold text-fg-muted">Panel Admin / TL</p>
            </div>

            <div className="flex items-center gap-1.5">
              <NotificationsBell align="left" />
              <ThemeToggle />
              <NavLink
                to="/"
                className="inline-flex items-center gap-1 rounded-xl border border-subtle bg-muted/60 px-2.5 py-1.5 text-xs font-semibold text-fg-secondary transition hover:bg-muted hover:text-fg"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Feed</span>
              </NavLink>
            </div>
          </div>

          <nav
            aria-label="Navegación administrativa"
            className="flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:gap-1 lg:overflow-visible lg:pb-0"
          >
            {visibleItems.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                    isActive
                      ? 'bg-riwi-soft text-riwi-primary'
                      : 'text-fg-secondary hover:bg-muted hover:text-fg'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="hidden border-t border-subtle pt-4 lg:block">
          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-fg-secondary transition hover:bg-status-danger-soft hover:text-status-danger"
          >
            <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Cerrar sesión</span>
          </button>
        </div>
      </aside>

      <main className="min-w-0 p-4 sm:p-6 lg:p-8">
        <Outlet />
      </main>
    </div>
  );
}
