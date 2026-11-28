import { useMutation } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useToastStore } from '@/components/ui/Toast';
import { analytics } from '@/core/analytics/analytics';
import { authService } from '@/core/auth/auth.service';
import { toErrorKey } from '@/core/errors/firebase-error-map';
import type { SignInFormValues, SignUpFormValues } from '../schemas';

export function useSignIn() {
  const { t } = useTranslation();
  const showToast = useToastStore((s) => s.show);

  return useMutation({
    mutationFn: (values: SignInFormValues) =>
      authService.signInWithEmail(values.email, values.password),
    onSuccess: () => {
      void analytics.track('sign_in', { method: 'email' });
    },
    onError: (error) => {
      showToast(t(toErrorKey(error)), 'error');
    },
  });
}

export function useSignUp() {
  const { t } = useTranslation();
  const showToast = useToastStore((s) => s.show);

  return useMutation({
    mutationFn: (values: SignUpFormValues) => authService.signUpWithEmail(values),
    onSuccess: () => {
      void analytics.track('sign_up', { method: 'email' });
    },
    onError: (error) => {
      showToast(t(toErrorKey(error)), 'error');
    },
  });
}

export function useSocialAuth() {
  const { t } = useTranslation();
  const showToast = useToastStore((s) => s.show);

  const googleMutation = useMutation({
    mutationFn: () => authService.signInWithGoogle(),
    onSuccess: () => void analytics.track('sign_in', { method: 'google' }),
    onError: (error) => showToast(t(toErrorKey(error)), 'error'),
  });

  const appleMutation = useMutation({
    mutationFn: () => authService.signInWithApple(),
    onSuccess: () => void analytics.track('sign_in', { method: 'apple' }),
    onError: (error) => showToast(t(toErrorKey(error)), 'error'),
  });

  const anonymousMutation = useMutation({
    mutationFn: () => authService.signInAnonymously(),
    onSuccess: () => void analytics.track('sign_in', { method: 'anonymous' }),
    onError: (error) => showToast(t(toErrorKey(error)), 'error'),
  });

  return {
    googleMutation,
    appleMutation,
    anonymousMutation,
  };
}
