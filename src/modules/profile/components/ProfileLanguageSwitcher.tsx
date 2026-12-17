import { useProfileLangStore } from '@/store/profile-lang.store';

const LANGS = ['es', 'en'] as const;

/**
 * Allows users to switch the profile language between Spanish and English (RN-14).
 */
export function ProfileLanguageSwitcher() {
  const lang = useProfileLangStore((state) => state.lang);
  const setLang = useProfileLangStore((state) => state.setLang);

  return (
    <div
      role="group"
      aria-label="Idioma del perfil"
      className="inline-flex rounded-xl bg-muted p-0.5"
    >
      {LANGS.map((value) => (
        <button
          key={value}
          type="button"
          aria-pressed={lang === value}
          onClick={() => setLang(value)}
          className={`h-8 rounded-[10px] px-3 text-xs font-semibold uppercase transition ${
            lang === value
              ? 'bg-surface text-riwi-primary shadow-xs'
              : 'text-fg-muted hover:text-fg'
          }`}
        >
          {value}
        </button>
      ))}
    </div>
  );
}
