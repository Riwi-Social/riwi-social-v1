import { Outlet } from 'react-router-dom';
import { Globe } from 'lucide-react';
import { useProfileLangStore } from '@/store/profile-lang.store';

export function ShowcaseLayout() {
  const lang = useProfileLangStore((s) => s.lang);
  const toggleLang = useProfileLangStore((s) => s.toggleLang);

  return (
    <div className="min-h-dvh bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <div>
            <p className="text-lg font-bold text-riwi-dark">Riwi Talent Showcase</p>
            <p className="text-xs text-slate-500">
              {lang === 'es'
                ? 'Selección corporativa de talento verificado'
                : 'Verified corporate talent shortlist'}
            </p>
          </div>
          <button
            type="button"
            onClick={toggleLang}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            <Globe className="h-4 w-4 text-riwi-primary" aria-hidden="true" />
            <span>{lang === 'es' ? 'ES / EN' : 'EN / ES'}</span>
          </button>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}
