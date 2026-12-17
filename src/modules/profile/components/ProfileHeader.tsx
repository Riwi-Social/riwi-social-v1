import { FileText, MapPin, Pencil } from 'lucide-react';

import { Badge, Button, Card } from '@/components/ui';
import { useProfileLangStore } from '@/store/profile-lang.store';
import { useUiStore } from '@/store/ui.store';

import type { UserProfile } from '../types/profile.types';
import { ProfileAvatar } from './ProfileAvatar';
import { ProfileLanguageSwitcher } from './ProfileLanguageSwitcher';

interface ProfileHeaderProps {
  profile: UserProfile;
  isEditing: boolean;
  onEdit: () => void;
}

/**
 * Banner, avatar, name, role and meta line of the technical profile.
 */
export function ProfileHeader({ profile, isEditing, onEdit }: ProfileHeaderProps) {
  const lang = useProfileLangStore((state) => state.lang);
  const showToast = useUiStore((state) => state.showToast);

  // CV generation belongs to a separate module (HU-10); placeholder for now.
  const handleGenerateCv = () => {
    showToast(
      lang === 'en'
        ? 'CV generation will be available soon.'
        : 'La generación de CV estará disponible próximamente.',
      'info',
    );
  };

  const meta = [profile.cohort, profile.clan, profile.location].filter(Boolean);

  return (
    <Card padding="none" className="overflow-hidden">
      <div
        aria-hidden="true"
        className="relative h-40 overflow-hidden bg-riwi-primary"
      >
        <div className="absolute -top-24 -right-16 h-80 w-80 rounded-full border-[40px] border-white/10" />
        <div className="absolute top-8 left-[55%] h-20 w-20 rotate-12 rounded-3xl border border-white/15" />
        <span className="absolute right-6 bottom-4 text-[10px] font-semibold tracking-[0.22em] text-white/60 uppercase">
          Conecta · Crea · Crece
        </span>
      </div>

      <div className="relative flex flex-wrap items-start justify-between gap-4 px-4 sm:px-7 pb-6">
        <div className="flex items-start gap-4">
          <ProfileAvatar name={profile.full_name} avatarUrl={profile.avatar_url} />

          <div className="pt-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-bold tracking-tight text-fg">
                {profile.full_name}
              </h1>
              <Badge variant="primary" size="xs">
                {profile.role}
              </Badge>
            </div>

            {meta.length > 0 ? (
              <p className="mt-1.5 flex items-center gap-1.5 text-xs text-fg-muted">
                <MapPin className="h-3.5 w-3.5 sm:hidden" aria-hidden="true" />
                {meta.join(' · ')}
              </p>
            ) : null}
          </div>
        </div>

        <div className="flex items-center gap-3 pt-4">
          <ProfileLanguageSwitcher />
          {!isEditing && (
            <>
              <Button
                variant="outline"
                leftIcon={<FileText className="h-3.5 w-3.5" aria-hidden="true" />}
                onClick={handleGenerateCv}
                className="text-xs"
              >
                {lang === 'en' ? 'Generate CV' : 'Generar CV'}
              </Button>
              <Button
                variant="outline"
                leftIcon={<Pencil className="h-3.5 w-3.5" aria-hidden="true" />}
                onClick={onEdit}
                className="text-xs"
              >
                {lang === 'en' ? 'Edit profile' : 'Editar perfil'}
              </Button>
            </>
          )}
        </div>
      </div>
    </Card>
  );
}
