import type { AuthUser } from '@/shared/types/api.types';
import type { LifecycleUser } from '../types/lifecycle.types';

/** Email is compared too: ids differ between the auth mock and the simulated backend. */
export function isOwnAccount(user: LifecycleUser, current: AuthUser | null): boolean {
  if (!current) return false;
  return user.id === current.id || user.email.toLowerCase() === current.email.toLowerCase();
}
