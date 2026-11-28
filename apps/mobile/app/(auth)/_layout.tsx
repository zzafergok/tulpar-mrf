import { Redirect, Stack } from 'expo-router';
import React from 'react';
import { useAuthStore } from '@/core/auth/auth.store';
import { appStorage, STORAGE_KEYS } from '@/core/storage/mmkv';

export default function AuthLayout() {
  const status = useAuthStore((s) => s.status);
  const onboardingDone = appStorage.getBoolean(STORAGE_KEYS.ONBOARDING_COMPLETED) ?? false;

  if (!onboardingDone) {
    return <Redirect href="/(onboarding)" />;
  }

  if (status === 'signedIn') {
    return <Redirect href="/(app)/(tabs)" />;
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}
