import { useQuery } from '@tanstack/react-query';
import { getGroupCoders } from '../services/academic.service';
import { academicKeys } from './academicQueryKeys';

/** Coders (members) of one group. Only fetched while a group is open in the dialog. */
export function useGroupCoders(groupId: string | null) {
  return useQuery({
    queryKey: academicKeys.groupCoders(groupId ?? ''),
    queryFn: () => getGroupCoders(groupId ?? ''),
    enabled: groupId !== null,
  });
}
