import { Redirect, Stack } from 'expo-router';
import React from 'react';
import { LoadingState } from '@/components/feedback/LoadingState';
import { useAuthStore } from '@/core/auth/auth.store';

export default function AppLayout() {
  const status = useAuthStore((s) => s.status);

  if (status === 'loading') {
    return <LoadingState />;
  }

  if (status === 'signedOut') {
    return <Redirect href="/sign-in" />;
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="settings/edit-profile" />
      <Stack.Screen name="paywall" options={{ presentation: 'modal' }} />
    </Stack>
  );
}
