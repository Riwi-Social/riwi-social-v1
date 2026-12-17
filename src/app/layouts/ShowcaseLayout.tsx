import { Outlet } from 'react-router-dom';
import { Globe } from 'lucide-react';
import { RiwiLogo, ThemeToggle } from '@/components/ui';
import { useProfileLangStore } from '@/store/profile-lang.store';

/**
 * Public corporate talent showcase layout (/showcase/:token) supporting ES/EN per RN-14.
 */
export function ShowcaseLayout() {
  const lang = useProfileLangStore((s) => s.lang);
  const toggleLang = useProfileLangStore((s) => s.toggleLang);

  return (
    <div className="min-h-dvh bg-app text-fg">
      <header className="sticky top-0 z-20 border-b border-subtle bg-surface/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3.5">
            <RiwiLogo size="sm" />
            <div className="hidden border-l border-subtle pl-3.5 sm:block">
              <p className="text-sm font-bold text-fg">Talent Showcase</p>
              <p className="text-xs text-fg-muted">
                {lang === 'es'
                  ? 'Selección corporativa de talento verificado'
                  : 'Verified corporate talent shortlist'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <button
              type="button"
              onClick={toggleLang}
              aria-label={lang === 'es' ? 'Switch language to English' : 'Cambiar idioma a Español'}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-subtle bg-surface px-3.5 py-2 text-xs font-semibold text-fg-secondary transition hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-riwi-primary"
            >
              <Globe className="h-4 w-4 text-riwi-primary" aria-hidden="true" />
              <span>{lang === 'es' ? 'ES / EN' : 'EN / ES'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <Outlet />
      </main>
    </div>
  );
}
