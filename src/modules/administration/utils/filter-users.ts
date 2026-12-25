import type { Role, UserStatus } from '@/shared/types/api.types';
import type { LifecycleUser } from '../types/lifecycle.types';

export interface UserFilters {
  search: string;
  role: Role | '';
  status: UserStatus | '';
}

export const EMPTY_USER_FILTERS: UserFilters = { search: '', role: '', status: '' };

/** Case and accent insensitive, so "maria" finds "María". */
const normalize = (value: string) =>
  value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();

export function filterUsers(users: LifecycleUser[], { search, role, status }: UserFilters) {
  const term = normalize(search);

  return users.filter(
    (user) =>
      (!role || user.role === role) &&
      (!status || user.status === status) &&
      (!term || normalize(user.fullName).includes(term) || normalize(user.email).includes(term)),
  );
}
