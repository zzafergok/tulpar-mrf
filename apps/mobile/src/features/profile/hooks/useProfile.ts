import type { UserProfile } from '@shared';
import { useAuthStore } from '@/core/auth/auth.store';
import { queryKeys } from '@/core/query/query-keys';
import { useFirestoreQuery } from '@/core/query/use-firestore-query';
import { profileRepository } from '../api/profile.repository';

export function useProfile() {
  const uid = useAuthStore((s) => s.user?.uid ?? null);

  return useFirestoreQuery<UserProfile | null>(
    queryKeys.profile(uid ?? 'anonymous'),
    (onData, onError) => {
      if (!uid) {
        onData(null);
        return () => {};
      }
      return profileRepository.subscribeProfile(uid, onData, onError);
    },
    Boolean(uid),
  );
}
