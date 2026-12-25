import type { LifecycleUser } from '../types/lifecycle.types';

/** Splits a cohort's CODERs into those who graduate and those who keep their role. */
export function splitCoders(coders: LifecycleUser[], excludeUserIds: string[]) {
  const ids = new Set(excludeUserIds);
  return {
    included: coders.filter((coder) => !ids.has(coder.id)),
    excluded: coders.filter((coder) => ids.has(coder.id)),
  };
}
