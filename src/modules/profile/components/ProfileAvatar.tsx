import { Avatar } from '@/components/ui';

interface ProfileAvatarProps {
  name: string;
  avatarUrl: string | null;
}

/**
 * Displays the user's profile picture overlapping the banner.
 */
export function ProfileAvatar({ name, avatarUrl }: ProfileAvatarProps) {
  return (
    <div className="-mt-12 rounded-3xl bg-surface p-1 shadow-sm ring-1 ring-subtle">
      <Avatar src={avatarUrl ?? undefined} name={name} size="2xl" shape="rounded" />
    </div>
  );
}
