import { NavLink, Outlet } from 'react-router-dom';
import { ArrowLeft, Briefcase, GraduationCap, ShieldAlert, Users } from 'lucide-react';

const ADMIN_ITEMS = [
  { to: '/admin', label: 'Gestión Académica', icon: GraduationCap, end: true },
  { to: '/admin/users', label: 'Usuarios y CSV', icon: Users },
  { to: '/admin/moderation', label: 'Moderación IA', icon: ShieldAlert },
  { to: '/admin/employability', label: 'Talento y Shortlists', icon: Briefcase },
];

export function AdminLayout() {
  return (
    <div className="min-h-dvh bg-slate-50 text-slate-900 lg:grid lg:grid-cols-[260px_minmax(0,1fr)]">
      <aside className="border-b border-slate-200 bg-white p-4 lg:min-h-dvh lg:border-r lg:border-b-0">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <p className="text-base font-bold text-riwi-dark">Panel Admin / TL</p>
            <p className="text-xs text-slate-500">Riwi Social</p>
          </div>
          <NavLink
            to="/"
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Feed
          </NavLink>
        </div>
        <nav aria-label="Navegación administrativa" className="space-y-1">
          {ADMIN_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-riwi-primary/10 text-riwi-primary'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>
      <main className="min-w-0 p-4 lg:p-8">
        <Outlet />
      </main>
    </div>
  );
}
