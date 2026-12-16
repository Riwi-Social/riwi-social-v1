import { Sparkles, Users } from 'lucide-react';
import { Outlet } from 'react-router-dom';
import { RiwiLogo, ThemeToggle } from '@/components/ui';

/**
 * Split-screen authentication layout inspired by the Riwi Social brand guidelines.
 */
export function AuthLayout() {
  return (
    <div className="grid min-h-dvh bg-app text-fg lg:grid-cols-2">
      {/* Left Brand Panel (Desktop) */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#6b5cff] via-[#5746e8] to-[#3f31b8] p-12 text-white lg:flex">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-white/10 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-riwi-accent/20 blur-3xl"
        />

        <div className="relative z-10">
          <RiwiLogo size="md" showTagline inverted />
        </div>

        <div className="relative z-10 max-w-md space-y-6">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold tracking-wide backdrop-blur-sm">
            <span className="h-2 w-2 rounded-full bg-riwi-accent" aria-hidden="true" />
            Comunidad privada de Riwi
          </span>

          <h1 className="text-4xl leading-tight font-extrabold tracking-tight">
            Conecta con quienes construyen el futuro.
          </h1>

          <p className="text-base leading-relaxed text-white/85">
            Comparte avances, descubre proyectos integradores y conecta con coders, Team Leaders y
            empresas aliadas en un solo lugar.
          </p>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
              <Users className="mb-2 h-5 w-5 text-riwi-accent" aria-hidden="true" />
              <p className="text-sm font-bold">Comunidad por cohorte</p>
              <p className="mt-0.5 text-xs text-white/75">Clanes, rutas y proyectos reales</p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
              <Sparkles className="mb-2 h-5 w-5 text-riwi-accent" aria-hidden="true" />
              <p className="text-sm font-bold">Talento verificable</p>
              <p className="mt-0.5 text-xs text-white/75">Badges, CV bilingüe y showcase</p>
            </div>
          </div>
        </div>

        <p className="relative z-10 text-xs text-white/70">
          © {new Date().getFullYear()} Riwi Social · Acceso exclusivo para miembros registrados
        </p>
      </aside>

      {/* Right Form Panel */}
      <main className="relative flex flex-col justify-between p-6 sm:p-10">
        <div className="flex items-center justify-between">
          <div className="lg:hidden">
            <RiwiLogo size="sm" showTagline />
          </div>
          <div className="ml-auto">
            <ThemeToggle />
          </div>
        </div>

        <div className="mx-auto my-auto w-full max-w-md py-8">
          <Outlet />
        </div>

        <p className="text-center text-xs text-fg-muted lg:text-left">
          Plataforma académica y de empleabilidad de Riwi
        </p>
      </main>
    </div>
  );
}
