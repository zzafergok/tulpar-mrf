import type { UpdateProfileInput, UserProfile } from '@shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useToastStore } from '@/components/ui/Toast';
import { analytics } from '@/core/analytics/analytics';
import { useAuthStore } from '@/core/auth/auth.store';
import { toErrorKey } from '@/core/errors/firebase-error-map';
import { queryKeys } from '@/core/query/query-keys';
import { profileRepository } from '../api/profile.repository';

export function useUpdateProfile() {
  const uid = useAuthStore((s) => s.user?.uid ?? null);
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const showToast = useToastStore((s) => s.show);

  return useMutation({
    mutationFn: async (input: UpdateProfileInput) => {
      if (!uid) throw new Error('User is not authenticated.');
      await profileRepository.updateProfile(uid, input);
      return input;
    },
    onMutate: async (input) => {
      if (!uid) return { previous: undefined };
      const key = queryKeys.profile(uid);
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<UserProfile | null>(key);

      if (previous) {
        queryClient.setQueryData<UserProfile>(key, {
          ...previous,
          displayName: input.displayName,
          locale: input.locale ?? previous.locale,
          photoURL: input.photoURL !== undefined ? input.photoURL : previous.photoURL,
          updatedAt: Date.now(),
        });
      }

      return { previous };
    },
    onSuccess: (input) => {
      void analytics.track('profile_updated', { locale: input.locale ?? 'tr' });
    },
    onError: (error, _variables, context) => {
      if (uid && context?.previous !== undefined) {
        queryClient.setQueryData(queryKeys.profile(uid), context.previous);
      }
      showToast(t(toErrorKey(error)), 'error');
    },
  });
}
