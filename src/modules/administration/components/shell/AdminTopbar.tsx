import { NavLink } from 'react-router-dom';
import { Bell, Menu } from 'lucide-react';
import { Avatar, ThemeToggle } from '@/components/ui';
import type { Role } from '@/shared/types/api.types';
import { useAuthStore } from '@/store/auth.store';
import { AdminLogo } from './AdminLogo';

const ROLE_LABELS: Record<Role, string> = {
  ADMIN: 'Administrador',
  TL: 'Team Leader',
  CODER: 'Coder',
  GRADUATE: 'Egresado',
};

interface AdminTopbarProps {
  onOpenMenu: () => void;
  isMenuOpen: boolean;
}

/**
 * Administration topbar: mobile menu button and logo, theme toggle, notifications link
 * (no badge: there is no notification data yet) and the signed-in user.
 */
export function AdminTopbar({ onOpenMenu, isMenuOpen }: AdminTopbarProps) {
  const user = useAuthStore((state) => state.user);
  const displayName = user?.fullName ?? 'Administrador';
  const roleLabel = user ? ROLE_LABELS[user.role] : 'Sin sesión iniciada';

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-subtle bg-surface/95 px-4 backdrop-blur lg:px-8">
      <button
        type="button"
        onClick={onOpenMenu}
        aria-label="Abrir menú de navegación"
        aria-expanded={isMenuOpen}
        aria-controls="admin-mobile-nav"
        className="rounded-xl p-2 text-fg-secondary transition hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-riwi-primary lg:hidden"
      >
        <Menu className="h-5 w-5" aria-hidden="true" />
      </button>
      <AdminLogo className="h-10 lg:hidden" />

      <div className="ml-auto flex items-center gap-2 sm:gap-3">
        <ThemeToggle />
        <NavLink
          to="/notifications"
          aria-label="Notificaciones"
          className="rounded-xl border border-subtle bg-surface p-2 text-fg-secondary transition hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-riwi-primary"
        >
          <Bell className="h-4 w-4" aria-hidden="true" />
        </NavLink>

        <span aria-hidden="true" className="hidden h-8 w-px bg-subtle sm:block" />

        <div className="flex items-center gap-3">
          <Avatar src={user?.avatarUrl} name={displayName} size="md" />
          <div className="hidden min-w-0 leading-tight sm:block">
            <p className="max-w-40 truncate text-sm font-semibold text-fg">{displayName}</p>
            <p className="text-xs text-fg-muted">{roleLabel}</p>
          </div>
        </div>
      </div>
    </header>
  );
}
