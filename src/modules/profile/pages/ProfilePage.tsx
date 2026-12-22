import { useLocation, useNavigate } from 'react-router-dom';

import { Card, ErrorState, Skeleton } from '@/components/ui';
import { useProfileLangStore } from '@/store/profile-lang.store';

import { useProfile } from '../hooks/useProfile';
import { ProfileActivity } from '../components/ProfileActivity';
import { ProfileBio } from '../components/ProfileBio';
import { ProfileEditForm } from '../components/ProfileEditForm';
import { ProfileHeader } from '../components/ProfileHeader';
import { ProfileInfo } from '../components/ProfileInfo';
import { ProfileLinks } from '../components/ProfileLinks';
import { ProfileSkills } from '../components/ProfileSkills';

const PROFILE_PATH = '/profile';
const PROFILE_EDIT_PATH = '/profile/edit';

/**
 * Displays and manages the user's technical profile.
 * `/profile` shows the read view; `/profile/edit` shows the edit form.
 */
export function ProfilePage() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const isEditing = pathname === PROFILE_EDIT_PATH;

  const en = useProfileLangStore((state) => state.lang) === 'en';

  const { data: profile, isLoading, isError, refetch } = useProfile();

  const closeEditor = () => {
    void navigate(PROFILE_PATH);
  };

  if (isLoading) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-72 w-full rounded-2xl" />
        <Skeleton className="h-32 w-full rounded-2xl" />
        <Skeleton className="h-24 w-full rounded-2xl" />
      </div>
    );
  }

  if (isError || !profile) {
    return (
      <ErrorState
        title={en ? 'Unable to load your profile' : 'No pudimos cargar tu perfil'}
        description={
          en
            ? 'Something went wrong while retrieving your technical profile.'
            : 'Ocurrió un error al obtener tu perfil técnico.'
        }
        onRetry={() => refetch()}
      />
    );
  }

  return (
    <div className="w-full space-y-5">
      <ProfileHeader
        profile={profile}
        isEditing={isEditing}
        onEdit={() => {
          void navigate(PROFILE_EDIT_PATH);
        }}
      />

      {isEditing ? (
        <Card padding="lg">
          <div className="mb-5">
            <h2 className="text-lg font-semibold text-fg">
              {en ? 'Edit your profile' : 'Editar tu perfil'}
            </h2>

            <p className="text-sm text-fg-secondary">
              {en
                ? 'Update your professional information.'
                : 'Actualiza tu información profesional.'}
            </p>
          </div>

          <ProfileEditForm profile={profile} onCancel={closeEditor} onSaved={closeEditor} />
        </Card>
      ) : (
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_288px]">
          <div className="space-y-5">
            <ProfileBio bioEs={profile.bioEs} bioEn={profile.bioEn ?? ''} />
            <ProfileSkills skills={profile.skills} />
            <ProfileActivity items={profile.recentActivity ?? []} />
          </div>

          <div className="space-y-5">
            <ProfileInfo email={profile.email} location={profile.location} />
            <ProfileLinks githubUrl={profile.githubUrl} linkedinUrl={profile.linkedinUrl} />
          </div>
        </div>
      )}
    </div>
  );
}
