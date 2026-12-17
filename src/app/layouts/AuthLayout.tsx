import { Award, Code2, GitBranch, Users } from 'lucide-react';
import { Outlet } from 'react-router-dom';
import { RiwiLogo, ThemeToggle } from '@/components/ui';

const HERO_PILLARS = [
  {
    icon: Users,
    badgeIcon: null,
    tag: 'Comunidad',
    title: 'Cohortes y clanes',
    description: 'Sincroniza con tu grupo y mentores.',
    footerPill: 'DEV · HSE · EN',
  },
  {
    icon: Code2,
    badgeIcon: GitBranch,
    tag: 'En equipo',
    title: 'Proyectos integradores',
    description: 'Software real auditado por TLs.',
    footerPill: 'GitHub & Deploy',
  },
  {
    icon: Award,
    badgeIcon: Award,
    tag: 'Empleabilidad',
    title: 'Talento verificable',
    description: 'Badges, skills y CV en PDF ES/EN.',
    footerPill: 'Badges · CV',
  },
] as const;

/**
 * Split-screen authentication layout combining the Figma Make visual identity,
 * real-product pillar cards, and eye-friendly dark mode surfaces.
 */
export function AuthLayout() {
  return (
    <div className="grid min-h-dvh bg-app text-fg lg:grid-cols-2">
      {/* Left Brand Panel (Desktop) */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#231b63] via-[#5a42e3] to-[#231b63] px-10 py-10 text-white transition-colors duration-200 dark:border-r dark:border-subtle dark:from-[#261f5c] dark:via-[#151836] dark:to-[#090c18] dark:text-fg lg:flex xl:px-14 xl:py-12">
        {/* Soft radial purple glow overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_15%,rgba(255,255,255,0.12),transparent_48%),radial-gradient(circle_at_85%_85%,rgba(76,53,214,0.26),transparent_50%)] dark:bg-[radial-gradient(circle_at_15%_15%,rgba(91,71,219,0.14),transparent_50%),radial-gradient(circle_at_85%_85%,rgba(67,48,176,0.12),transparent_50%)]"
        />

        {/* Subtle technical grid pattern */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-60 dark:opacity-25"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgb(255 255 255 / 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgb(255 255 255 / 0.08) 1px, transparent 1px)',
            backgroundSize: '36px 36px',
          }}
        />

        {/* Geometric ambient shapes (muted purple tones in dark mode) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-white/8 dark:bg-[#4e3cc7]/12"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 -left-24 h-96 w-96 rounded-full border-[28px] border-white/8 dark:border-[#4e3cc7]/10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/3 right-12 h-14 w-14 rotate-12 rounded-2xl border border-white/15 bg-white/4 dark:border-[#6b5cff]/14 dark:bg-[#4e3cc7]/8"
        />

        {/* Top brand lockup */}
        <div className="relative z-10 mx-auto w-full max-w-2xl">
          <RiwiLogo size="md" showTagline inverted />
        </div>

        {/* Center hero copy + 3 real-product pillar cards */}
        <div className="relative z-10 mx-auto my-auto w-full max-w-2xl space-y-7 py-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/12 px-3.5 py-1.5 text-xs font-medium tracking-wide backdrop-blur-sm dark:border-subtle dark:bg-surface/80 dark:text-fg-secondary">
            <span
              className="h-2 w-2 rounded-full bg-riwi-accent shadow-[0_0_8px_#5acca4]"
              aria-hidden="true"
            />
            Comunidad privada de Riwi
          </span>

          <div className="space-y-4">
            <h1 className="max-w-xl text-4xl leading-[1.08] font-bold tracking-tight xl:text-[2.85rem]">
              Conecta con quienes{' '}
              <span className="text-[#d3c8ff] dark:text-riwi-primary">construyen el</span> futuro.
            </h1>

            <p className="max-w-lg text-base leading-relaxed text-white/85 dark:text-fg-muted">
              La plataforma académica y de empleabilidad para coders, Team Leaders y empresas
              aliadas. Comparte avances, clanes y proyectos integradores en un solo lugar.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1 xl:grid-cols-3" aria-hidden="true">
            {HERO_PILLARS.map((pillar, index) => {
              const Icon = pillar.icon;
              const BadgeIcon = pillar.badgeIcon;
              const isThirdOnLg = index === 2;

              return (
                <div
                  key={pillar.title}
                  className={`flex flex-col justify-between rounded-2xl border border-white/20 bg-white/10 p-4 shadow-lg shadow-black/10 backdrop-blur-md dark:border-subtle dark:bg-surface/85 dark:shadow-black/30 ${
                    isThirdOnLg ? 'col-span-2 xl:col-span-1' : ''
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white dark:bg-riwi-soft dark:text-riwi-primary">
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="rounded-full bg-white/12 px-2.5 py-0.5 text-[10px] font-semibold text-white/90 dark:bg-muted dark:text-fg-secondary">
                        {pillar.tag}
                      </span>
                    </div>

                    <p className="mt-3 text-sm font-bold leading-snug text-white dark:text-fg">
                      {pillar.title}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-white/75 dark:text-fg-muted">
                      {pillar.description}
                    </p>
                  </div>

                  <div className="mt-3.5 border-t border-white/12 pt-2.5 dark:border-subtle">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold tracking-wide text-white/90 dark:bg-muted dark:text-fg-secondary">
                      {BadgeIcon ? <BadgeIcon className="h-3 w-3 text-riwi-accent" /> : null}
                      {pillar.footerPill}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Left panel footer */}
        <p className="relative z-10 mx-auto w-full max-w-2xl text-[11px] font-semibold tracking-[0.16em] uppercase text-white/65 dark:text-fg-muted">
          Un solo lugar para conectar, compartir y construir juntos.
        </p>
      </aside>

      {/* Right Form Panel */}
      <main className="relative flex flex-col justify-between overflow-hidden bg-app bg-[radial-gradient(circle_at_top_right,rgba(107,92,255,0.06),transparent_55%)] p-6 sm:p-10 dark:bg-[radial-gradient(circle_at_top_right,rgba(78,60,199,0.08),transparent_55%)]">
        {/* Soft decorative accents for mobile/tablet */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-20 h-56 w-56 rounded-full bg-riwi-primary/8 dark:bg-[#4e3cc7]/10 lg:hidden"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-20 -left-20 h-56 w-56 rounded-full border-[20px] border-riwi-primary/8 dark:border-[#4e3cc7]/10 lg:hidden"
        />

        <div className="relative z-10 flex items-center justify-between">
          <div className="lg:hidden">
            <RiwiLogo size="sm" showTagline />
          </div>
          <div className="ml-auto">
            <ThemeToggle />
          </div>
        </div>

        {/* Elevated Card on sm+ viewports; clean full-width layout on mobile */}
        <div className="relative z-10 mx-auto my-auto w-full max-w-[464px] py-6 sm:rounded-2xl sm:border sm:border-subtle sm:bg-surface sm:p-8 sm:shadow-[0_20px_50px_-15px_rgba(24,30,75,0.08)] dark:sm:shadow-[0_20px_50px_-15px_rgba(0,0,0,0.45)]">
          <Outlet />
        </div>

        <p className="relative z-10 text-center text-xs text-fg-muted lg:text-left">
          © {new Date().getFullYear()} Riwi Social · Plataforma académica y de empleabilidad
        </p>
      </main>
    </div>
  );
}
