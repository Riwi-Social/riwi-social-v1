import { Card } from '@/components/ui';
import { useProfileLangStore } from '@/store/profile-lang.store';

interface ProfileBioProps {
  bioEs: string;
  bioEn: string;
}

/**
 * Displays the user's biography according to the selected language.
 * Falls back to the Spanish biography when the English version is empty.
 */
export function ProfileBio({ bioEs, bioEn }: ProfileBioProps) {
  const lang = useProfileLangStore((state) => state.lang);

  const biography = lang === 'en' && bioEn.trim() ? bioEn : bioEs;

  return (
    <Card padding="lg" className="px-6">
      <section className="space-y-3">
        <h2 className="text-sm font-bold text-fg">
          {lang === 'en' ? 'About me' : 'Sobre mí'}
        </h2>

        <p className="text-xs leading-7 whitespace-pre-wrap text-fg-secondary">
          {biography ||
            (lang === 'en'
              ? 'No biography available.'
              : 'No hay biografía disponible.')}
        </p>
      </section>
    </Card>
  );
}
