import { useEffect, useRef, useState, type FormEvent } from 'react';
import { NavLink, Outlet, useMatch, useNavigate } from 'react-router-dom';
import {
  Bell,
  Bookmark,
  Briefcase,
  ChevronDown,
  FolderKanban,
  Home,
  KeyRound,
  LogOut,
  Menu,
  MessageSquare,
  Plus,
  Search,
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
  { to: '/coders', label: 'Explorar coders', icon: Users, hideForGraduate: true },
  { to: '/projects', label: 'Proyectos', icon: FolderKanban, hideForGraduate: true },
  { to: '/profile', label: 'Mi perfil', icon: User },
  { to: '/saved', label: 'Guardados', icon: Bookmark },
  { to: '/messages', label: 'Mensajes', icon: MessageSquare },
  { to: '/admin', label: 'Administración', icon: Shield, adminOrTlOnly: true },
];

/**
 * Primary Mobile-First layout with sticky global header, 3-column desktop grid (RNF-01),
 * mobile drawer + bottom bar, and full semantic Light/Dark mode support.
 */
export function MainLayout() {
  const user = useAuthStore((s) => s.user);
  const logout = useLogout();
  const navigate = useNavigate();

  const isMobileDrawerOpen = useUiStore((s) => s.isMobileDrawerOpen);
  const openMobileDrawer = useUiStore((s) => s.openMobileDrawer);
  const closeMobileDrawer = useUiStore((s) => s.closeMobileDrawer);

  const [searchQuery, setSearchQuery] = useState('');
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);

  const drawerRef = useRef<HTMLDialogElement | null>(null);
  const profileMenuRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  // Grid-heavy pages (coders directory) use the full width without the right widgets column.
  const isFullWidthPage = useMatch('/coders') !== null;

  const isGraduate = user?.role === 'GRADUATE';
  const isAdminOrTl = user?.role === 'ADMIN' || user?.role === 'TL';

  useEffect(() => {
    const dialog = drawerRef.current;
    if (!dialog) return;
    if (isMobileDrawerOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isMobileDrawerOpen && dialog.open) {
      dialog.close();
    }
  }, [isMobileDrawerOpen]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchInputRef.current?.focus();
      } else if (event.key === 'Escape') {
        setIsProfileMenuOpen(false);
      }
    };

    const handleClickOutside = (event: MouseEvent) => {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(event.target as Node)
      ) {
        setIsProfileMenuOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const visibleNavItems = NAV_ITEMS.filter((item) => {
    if (item.hideForGraduate && isGraduate) return false;
    if (item.adminOrTlOnly && !isAdminOrTl) return false;
    return true;
  });

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = searchQuery.trim();
    const target = isGraduate ? '/' : '/coders';
    navigate(trimmed ? `${target}?q=${encodeURIComponent(trimmed)}` : target);
    setIsMobileSearchOpen(false);
  };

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
            <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        </li>
      ))}
    </ul>
  );

  const userSubtitle = user
    ? user.tlArea
      ? `${user.role} · ${user.tlArea}`
      : user.role
    : '';

  return (
    <div className="min-h-dvh bg-app text-fg">
      {/* Global Sticky Top Header (Mobile + Desktop) */}
      <header className="sticky top-0 z-30 border-b border-subtle bg-surface/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 lg:gap-6 lg:px-6">
          {/* Left: Mobile Drawer Trigger + Brand Logo */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={openMobileDrawer}
              aria-label="Abrir menú de navegación"
              aria-expanded={isMobileDrawerOpen}
              aria-controls="mobile-nav-drawer"
              className="rounded-xl p-2 text-fg-secondary transition hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-riwi-primary lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>

            <NavLink to="/" aria-label="Ir al inicio" className="flex items-center">
              <span className="sm:hidden">
                <RiwiLogo size="sm" />
              </span>
              <span className="hidden sm:inline-flex">
                <RiwiLogo size="sm" showTagline />
              </span>
            </NavLink>
          </div>

          {/* Center: Global Search Bar (md+) */}
          <form
            onSubmit={handleSearchSubmit}
            role="search"
            className="hidden max-w-xl flex-1 md:block"
          >
            <div className="group relative flex items-center">
              <Search
                className="pointer-events-none absolute left-3.5 h-4 w-4 text-fg-muted transition-colors group-focus-within:text-riwi-primary"
                aria-hidden="true"
              />
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Busca coders, proyectos o publicaciones..."
                aria-label="Buscar en Riwi Social"
                className="h-10 w-full rounded-xl border border-subtle bg-app pr-14 pl-10 text-sm text-fg placeholder:text-fg-muted transition focus:border-riwi-primary focus:bg-surface focus:outline-none focus:ring-3 focus:ring-riwi-primary/15"
              />
              <kbd className="pointer-events-none absolute right-3 hidden rounded-md border border-subtle bg-surface px-1.5 py-0.5 font-mono text-[10px] font-semibold text-fg-muted lg:inline-flex">
                Ctrl K
              </kbd>
            </div>
          </form>

          {/* Right: Mobile Search Toggle, Theme Switch, Notifications & Profile Menu */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <button
              type="button"
              onClick={() => setIsMobileSearchOpen((prev) => !prev)}
              aria-label="Buscar"
              aria-expanded={isMobileSearchOpen}
              className="rounded-xl p-2 text-fg-secondary transition hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-riwi-primary md:hidden"
            >
              <Search className="h-5 w-5" aria-hidden="true" />
            </button>

            <ThemeToggle />

            <NavLink
              to="/notifications"
              aria-label="Notificaciones"
              title="Notificaciones"
              className={({ isActive }) =>
                `rounded-xl p-2 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-riwi-primary ${
                  isActive
                    ? 'bg-riwi-soft text-riwi-primary'
                    : 'text-fg-secondary hover:bg-muted hover:text-fg'
                }`
              }
            >
              <Bell className="h-5 w-5" aria-hidden="true" />
            </NavLink>

            {user ? (
              <div ref={profileMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setIsProfileMenuOpen((prev) => !prev)}
                  aria-haspopup="menu"
                  aria-expanded={isProfileMenuOpen}
                  aria-label={`Menú de perfil de ${user.fullName}`}
                  className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-transparent px-1.5 py-1 text-left transition hover:border-subtle hover:bg-muted/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-riwi-primary"
                >
                  <Avatar src={user.avatarUrl} name={user.fullName} size="sm" online />
                  <div className="hidden min-w-0 lg:block">
                    <p className="max-w-36 truncate text-xs font-bold text-fg">
                      {user.fullName}
                    </p>
                    <p className="truncate text-[11px] text-fg-muted">{userSubtitle}</p>
                  </div>
                  <ChevronDown
                    className={`hidden h-4 w-4 text-fg-muted transition-transform lg:block ${
                      isProfileMenuOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {isProfileMenuOpen ? (
                  <div
                    role="menu"
                    aria-label="Opciones de perfil"
                    className="absolute right-0 mt-2 w-60 rounded-2xl border border-subtle bg-elevated p-2 shadow-lg shadow-black/10 dark:shadow-black/40"
                  >
                    <div className="border-b border-subtle px-3 py-2">
                      <p className="truncate text-xs font-bold text-fg">{user.fullName}</p>
                      <p className="truncate text-[11px] text-fg-muted">{user.email}</p>
                    </div>

                    <div className="mt-1 space-y-0.5">
                      <NavLink
                        to="/profile"
                        role="menuitem"
                        onClick={() => setIsProfileMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-fg-secondary transition hover:bg-muted hover:text-fg"
                      >
                        <User className="h-4 w-4" aria-hidden="true" />
                        <span>Ver mi perfil</span>
                      </NavLink>

                      <NavLink
                        to="/change-password"
                        role="menuitem"
                        onClick={() => setIsProfileMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-fg-secondary transition hover:bg-muted hover:text-fg"
                      >
                        <KeyRound className="h-4 w-4" aria-hidden="true" />
                        <span>Cambiar contraseña</span>
                      </NavLink>

                      {isAdminOrTl ? (
                        <NavLink
                          to="/admin"
                          role="menuitem"
                          onClick={() => setIsProfileMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-fg-secondary transition hover:bg-muted hover:text-fg"
                        >
                          <Shield className="h-4 w-4" aria-hidden="true" />
                          <span>Panel Admin / TL</span>
                        </NavLink>
                      ) : null}
                    </div>

                    <div className="mt-1 border-t border-subtle pt-1">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setIsProfileMenuOpen(false);
                          logout();
                        }}
                        className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-status-danger transition hover:bg-status-danger-soft"
                      >
                        <LogOut className="h-4 w-4" aria-hidden="true" />
                        <span>Cerrar sesión</span>
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>

        {/* Expandable Mobile Search Row */}
        {isMobileSearchOpen ? (
          <form
            onSubmit={handleSearchSubmit}
            role="search"
            className="border-t border-subtle px-4 py-2.5 md:hidden"
          >
            <div className="relative flex items-center">
              <Search
                className="pointer-events-none absolute left-3.5 h-4 w-4 text-fg-muted"
                aria-hidden="true"
              />
              <input
                type="search"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Busca coders, proyectos o publicaciones..."
                aria-label="Buscar en Riwi Social"
                className="h-10 w-full rounded-xl border border-subtle bg-app pr-3.5 pl-10 text-sm text-fg placeholder:text-fg-muted focus:border-riwi-primary focus:bg-surface focus:outline-none"
              />
            </div>
          </form>
        ) : null}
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

            {user ? (
              <div className="flex items-center gap-2.5 rounded-xl border border-subtle bg-muted/60 p-2.5">
                <Avatar src={user.avatarUrl} name={user.fullName} size="sm" online />
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-fg">{user.fullName}</p>
                  <Badge variant="primary" className="mt-0.5 px-1.5 py-0 text-[10px]">
                    {userSubtitle}
                  </Badge>
                </div>
              </div>
            ) : null}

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
      <div
        className={`mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-5 pb-24 lg:px-6 lg:py-6 lg:pb-10 ${
          isFullWidthPage
            ? 'lg:grid-cols-[240px_minmax(0,1fr)]'
            : 'lg:grid-cols-[240px_minmax(0,1fr)_300px]'
        }`}
      >
        {/* Left Navigation Column (Figma-inspired lightweight sticky sidebar) */}
        <aside className="hidden lg:block">
          <div className="sticky top-20 flex max-h-[calc(100dvh-6.5rem)] flex-col justify-between gap-6">
            <div className="space-y-4">
              <nav aria-label="Navegación principal">{renderNavLinks()}</nav>

              <button
                type="button"
                onClick={() => navigate('/?compose=1')}
                className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-riwi-primary px-4 text-sm font-semibold text-white shadow-[0_10px_22px_-6px_rgba(107,92,255,0.45)] transition hover:bg-riwi-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-riwi-primary"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Crear publicación</span>
              </button>
            </div>

            <div className="rounded-2xl border border-subtle bg-surface px-4 py-3 text-xs text-fg-muted">
              <p className="font-semibold text-fg-secondary">Riwi Social · Comunidad</p>
              <p className="mt-0.5">© {new Date().getFullYear()} · Acceso privado</p>
            </div>
          </div>
        </aside>

        {/* Center Main Content Column */}
        <main className="min-w-0">
          <Outlet />
        </main>

        {/* Right Contextual Widgets Column */}
        <aside className={isFullWidthPage ? 'hidden' : 'hidden lg:block'}>
          <div className="space-y-4">
            {!isGraduate ? (
              <section className="rounded-2xl border border-subtle bg-surface p-4 shadow-xs">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-bold text-fg">Proyectos que buscan equipo</h2>
                  <Briefcase className="h-4 w-4 text-fg-muted" aria-hidden="true" />
                </div>
                <p className="mt-2 text-xs leading-relaxed text-fg-muted">
                  Aquí se mostrarán los Proyectos Integradores con vacantes disponibles de tu
                  cohorte.
                </p>
                <NavLink
                  to="/projects"
                  className="mt-3 inline-flex text-xs font-semibold text-riwi-primary hover:underline"
                >
                  Explorar todos los proyectos
                </NavLink>
              </section>
            ) : null}

            {!isGraduate ? (
              <section className="rounded-2xl border border-subtle bg-surface p-4 shadow-xs">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-bold text-fg">Coders de tu cohorte</h2>
                  <NavLink
                    to="/coders"
                    className="text-xs font-semibold text-riwi-primary hover:underline"
                  >
                    Ver todos
                  </NavLink>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-fg-muted">
                  Conecta con compañeros de tu clan y ruta para formar equipo o compartir
                  avances.
                </p>
              </section>
            ) : null}

            <section className="rounded-2xl border border-subtle bg-surface p-4 shadow-xs">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-fg">Actividad reciente</h2>
                <Badge variant="primary">TL</Badge>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-fg-muted">
                Recordatorios de entrega, comunicados oficiales y actividad de tu comunidad.
              </p>
              <NavLink
                to="/notifications"
                className="mt-3 inline-flex text-xs font-semibold text-riwi-primary hover:underline"
              >
                Ver notificaciones
              </NavLink>
            </section>
          </div>
        </aside>
      </div>

      {/* Floating Chat Quick-Access Button (Desktop + Mobile) */}
      <NavLink
        to="/messages"
        aria-label="Abrir mensajes"
        title="Abrir mensajes"
        className="fixed right-4 bottom-20 z-20 flex h-12 w-12 items-center justify-center rounded-2xl bg-riwi-primary text-white shadow-[0_12px_26px_-6px_rgba(107,92,255,0.55)] transition hover:scale-105 hover:bg-riwi-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-riwi-primary lg:right-6 lg:bottom-6"
      >
        <MessageSquare className="h-5 w-5" aria-hidden="true" />
        <span
          aria-hidden="true"
          className="absolute -top-0.5 -right-0.5 h-3 w-3 rounded-full bg-riwi-accent ring-2 ring-surface"
        />
      </NavLink>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Navegación inferior"
        className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-subtle bg-surface/95 px-2 py-1.5 backdrop-blur lg:hidden"
      >
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 rounded-xl px-2.5 py-1 text-[11px] font-semibold transition ${
              isActive ? 'text-riwi-primary' : 'text-fg-muted hover:text-fg'
            }`
          }
        >
          <Home className="h-5 w-5" aria-hidden="true" />
          <span>Inicio</span>
        </NavLink>

        <NavLink
          to={isGraduate ? '/messages' : '/coders'}
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 rounded-xl px-2.5 py-1 text-[11px] font-semibold transition ${
              isActive ? 'text-riwi-primary' : 'text-fg-muted hover:text-fg'
            }`
          }
        >
          {isGraduate ? (
            <MessageSquare className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Users className="h-5 w-5" aria-hidden="true" />
          )}
          <span>{isGraduate ? 'Mensajes' : 'Explorar'}</span>
        </NavLink>

        <button
          type="button"
          onClick={() => navigate('/?compose=1')}
          aria-label="Crear publicación"
          className="-mt-6 flex flex-col items-center gap-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-riwi-primary"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-riwi-primary text-white shadow-[0_8px_20px_-4px_rgba(107,92,255,0.55)] ring-4 ring-surface">
            <Plus className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="text-[11px] font-semibold text-fg-muted">Publicar</span>
        </button>

        <NavLink
          to={isGraduate ? '/saved' : '/projects'}
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 rounded-xl px-2.5 py-1 text-[11px] font-semibold transition ${
              isActive ? 'text-riwi-primary' : 'text-fg-muted hover:text-fg'
            }`
          }
        >
          {isGraduate ? (
            <Bookmark className="h-5 w-5" aria-hidden="true" />
          ) : (
            <FolderKanban className="h-5 w-5" aria-hidden="true" />
          )}
          <span>{isGraduate ? 'Guardados' : 'Proyectos'}</span>
        </NavLink>

        <NavLink
          to="/profile"
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 rounded-xl px-2.5 py-1 text-[11px] font-semibold transition ${
              isActive ? 'text-riwi-primary' : 'text-fg-muted hover:text-fg'
            }`
          }
        >
          <User className="h-5 w-5" aria-hidden="true" />
          <span>Perfil</span>
        </NavLink>
      </nav>
    </div>
  );
}
