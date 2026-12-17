import { Card, Skeleton } from '@/components/ui';

/** Loading placeholder with the same silhouette as `CohortCard`. */
export function CohortCardSkeleton() {
  return (
    <Card padding="lg" aria-hidden="true">
      <div className="flex items-start justify-between">
        <Skeleton className="h-10 w-10 rounded-xl" />
        <Skeleton className="h-5 w-16 rounded-full" />
      </div>
      <Skeleton className="mt-4 h-5 w-32" />
      <Skeleton className="mt-2 h-4 w-40" />
      <Skeleton className="mt-4 h-16 w-full rounded-xl" />
      <div className="mt-5 flex justify-between">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-4 w-24" />
      </div>
    </Card>
  );
}

/** Loading placeholder with the same silhouette as `AcademicGroupCard`. */
export function AcademicGroupCardSkeleton() {
  return (
    <Card padding="lg" aria-hidden="true">
      <div className="flex items-start justify-between">
        <Skeleton className="h-5 w-36" />
        <Skeleton className="h-5 w-12 rounded-full" />
      </div>
      <Skeleton className="mt-2 h-4 w-24" />
      <Skeleton className="mt-3 h-5 w-28 rounded-full" />
      <Skeleton className="mt-5 h-10 w-full" />
      <Skeleton className="mt-4 h-9 w-full rounded-xl" />
      <Skeleton className="mt-2 h-9 w-full rounded-xl" />
      <div className="mt-5 flex gap-5">
        <Skeleton className="h-4 w-16" />
        <Skeleton className="h-4 w-36" />
      </div>
    </Card>
  );
}

/** Loading placeholder for `TlAssignmentsTable`. */
export function TlTableSkeleton() {
  return (
    <Card padding="none" aria-hidden="true">
      <div className="space-y-4 p-5">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
      </div>
    </Card>
  );
}
