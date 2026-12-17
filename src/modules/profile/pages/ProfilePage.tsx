
import { useState } from 'react';

import { Card, ErrorState, Skeleton } from '@/components/ui';

import { useProfile } from '../hooks/useProfile';
import { ProfileActivity } from '../components/ProfileActivity';
import { ProfileBio } from '../components/ProfileBio';
import { ProfileEditForm } from '../components/ProfileEditForm';
import { ProfileHeader } from '../components/ProfileHeader';
import { ProfileInfo } from '../components/ProfileInfo';
import { ProfileLinks } from '../components/ProfileLinks';
import { ProfileSkills } from '../components/ProfileSkills';

/**
 * Displays and manages the user's technical profile.
 */
export function ProfilePage() {
  const [isEditing, setIsEditing] = useState(false);

  const {
    data: profile,
    isLoading,
    isError,
    refetch,
  } = useProfile('user-001');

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
        title="Unable to load your profile"
        description="Something went wrong while retrieving your technical profile."
        onRetry={() => refetch()}
      />
    );
  }

  return (
    <div className="w-full space-y-5">
      <ProfileHeader
        profile={profile}
        isEditing={isEditing}
        onEdit={() => setIsEditing(true)}
      />

      {isEditing ? (
        <Card padding="lg">
          <div className="mb-5">
            <h2 className="text-lg font-semibold text-fg">
              Edit your profile
            </h2>

            <p className="text-sm text-fg-secondary">
              Update your professional information.
            </p>
          </div>

          <ProfileEditForm
            profile={profile}
            onCancel={() => setIsEditing(false)}
          />
        </Card>
      ) : (
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_288px]">
          <div className="space-y-5">
            <ProfileBio bioEs={profile.bio_es} bioEn={profile.bio_en ?? ''} />
            <ProfileSkills skills={profile.skills} />
            <ProfileActivity items={profile.recent_activity ?? []} />
          </div>

          <div className="space-y-5">
            <ProfileInfo email={profile.email} location={profile.location} />
            <ProfileLinks
              githubUrl={profile.github_url}
              linkedinUrl={profile.linkedin_url}
            />
          </div>
        </div>
      )}
    </div>
  );
}
