import { useState } from 'react';

type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

interface AvatarProps {
  src?: string | null;
  name?: string | null;
  size?: AvatarSize;
  online?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<AvatarSize, string> = {
  xs: 'h-6 w-6 text-[10px]',
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-12 w-12 text-base',
  xl: 'h-16 w-16 text-lg',
};

function getInitials(name?: string | null): string {
  const parts = (name ?? '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

/**
 * User avatar with automatic initials fallback and optional online indicator.
 */
export function Avatar({
  src,
  name,
  size = 'md',
  online = false,
  className = '',
}: AvatarProps) {
  const [hasError, setHasError] = useState(false);
  const showImage = Boolean(src) && !hasError;

  return (
    <div className={`relative inline-flex shrink-0 ${className}`}>
      {showImage ? (
        <img
          src={src ?? undefined}
          alt={name ?? 'Avatar'}
          onError={() => setHasError(true)}
          className={`rounded-full object-cover ring-1 ring-subtle ${SIZE_CLASSES[size]}`}
        />
      ) : (
        <div
          aria-label={name ?? 'Avatar'}
          className={`flex items-center justify-center rounded-full bg-riwi-soft font-semibold text-riwi-primary ring-1 ring-subtle ${SIZE_CLASSES[size]}`}
        >
          {getInitials(name)}
        </div>
      )}

      {online ? (
        <span
          aria-label="En línea"
          className="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full bg-riwi-accent ring-2 ring-surface"
        />
      ) : null}
    </div>
  );
}
