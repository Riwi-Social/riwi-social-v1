import { NavLink } from 'react-router-dom';
import {
  ArrowLeft,
  Briefcase,
  GraduationCap,
  LogOut,
  ShieldAlert,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react';
import { RiwiLogo } from '@/components/ui';
import { useLogout } from '@/modules/auth/hooks/useAuth';
import { useAuthStore } from '@/store/auth.store';

interface AdminNavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  adminOnly?: boolean;
}

/** Only routes that exist today. Sections other than "Gestión Académica" are still placeholders. */
const ADMIN_NAV_ITEMS: readonly AdminNavItem[] = [
  { to: '/admin/academic', label: 'Gestión Académica', icon: GraduationCap },
  { to: '/admin/users', label: 'Usuarios y CSV', icon: Users, adminOnly: true },
  { to: '/admin/moderation', label: 'Moderación IA', icon: ShieldAlert },
  { to: '/admin/employability', label: 'Talento y Shortlists', icon: Briefcase },
];

const LINK_BASE =
  'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-riwi-primary';

interface AdminSidebarProps {
  /** Called after following a link (used to close the mobile drawer). */
  onNavigate?: () => void;
  /** When provided, renders a close button (mobile drawer). */
  onClose?: () => void;
}

/** Administration sidebar: logo, session card, navigation, way back to the feed and logout. */
export function AdminSidebar({ onNavigate, onClose }: AdminSidebarProps) {
  const logout = useLogout();
  const role = useAuthStore((s) => s.user?.role);
  const visibleItems = ADMIN_NAV_ITEMS.filter((item) => !item.adminOnly || role === 'ADMIN');

  return (
    <div className="flex h-full flex-col gap-5 p-4">
      <div className="flex items-center justify-between gap-2 px-1">
        <div className="space-y-1">
          <RiwiLogo size="sm" />
          <p className="text-xs font-semibold text-fg-muted">Panel Admin / TL</p>
        </div>
        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar menú"
            autoFocus
            className="rounded-xl p-2 text-fg-muted transition hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-riwi-primary"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      <div className="rounded-xl bg-riwi-soft px-4 py-3">
        <p className="text-[10px] font-bold tracking-[0.16em] text-riwi-primary uppercase">
          Sesión administrativa
        </p>
        <p className="mt-0.5 text-xs text-fg-muted">Control y moderación de plataforma</p>
      </div>

      <nav aria-label="Navegación administrativa" className="flex-1">
        <ul className="space-y-1">
          {visibleItems.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                onClick={onNavigate}
                className={({ isActive }) =>
                  `${LINK_BASE} ${
                    isActive
                      ? 'bg-riwi-soft font-semibold text-riwi-primary'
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
      </nav>

      <div className="space-y-1 border-t border-subtle pt-3">
        <NavLink
          to="/"
          onClick={onNavigate}
          className={`${LINK_BASE} text-fg-secondary hover:bg-muted hover:text-fg`}
        >
          <ArrowLeft className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span>Volver al Feed</span>
        </NavLink>
        <button
          type="button"
          onClick={logout}
          className={`${LINK_BASE} w-full text-fg-secondary hover:bg-status-danger-soft hover:text-status-danger`}
        >
          <LogOut className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span>Cerrar sesión</span>
        </button>
      </div>
    </div>
  );
}
