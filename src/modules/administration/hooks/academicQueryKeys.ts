/** Hierarchical TanStack Query keys for the academic management module. */
export const academicKeys = {
  all: ['academic'] as const,
  cohorts: () => [...academicKeys.all, 'cohorts'] as const,
  groups: () => [...academicKeys.all, 'groups'] as const,
  // Mock-only reads (no contract endpoint).
  tlUsers: () => [...academicKeys.all, 'tl-users'] as const,
  tlAssignments: () => [...academicKeys.all, 'tl-assignments'] as const,
};
