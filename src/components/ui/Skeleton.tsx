interface SkeletonProps {
  className?: string;
}

/**
 * Animated loading placeholder block.
 */
export function Skeleton({ className = 'h-4 w-full' }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-lg bg-muted ${className}`}
    />
  );
}
