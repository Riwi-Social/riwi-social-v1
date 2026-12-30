import { useMutation } from '@tanstack/react-query';
import { usersService } from '../services/users.service';
import type { CreateUserPayload } from '../types/users.types';

export const USERS_MUTATION_KEYS = {
  all: ['users'] as const,
  create: ['users', 'create'] as const,
  bulkUpload: ['users', 'bulk-upload'] as const,
};

/** Registers a single user through POST /users (ADMIN). */
export function useCreateUser() {
  return useMutation({
    mutationKey: USERS_MUTATION_KEYS.create,
    mutationFn: (payload: CreateUserPayload) => usersService.createUser(payload),
  });
}

/** Provisions users from a CSV file through POST /users/bulk-upload (ADMIN). */
export function useBulkUploadUsers() {
  return useMutation({
    mutationKey: USERS_MUTATION_KEYS.bulkUpload,
    mutationFn: (file: File) => usersService.bulkUpload(file),
  });
}
