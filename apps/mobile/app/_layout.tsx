import { Redirect, Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { useAutomaticScreenTracking } from '@/core/analytics/analytics';
import { isForceUpdateRequired } from '@/core/app-state/force-update';
import { useAuthStore } from '@/core/auth/auth.store';
import { initializeAppCheck } from '@/core/firebase/app-check';
import { initializeFirebaseServices } from '@/core/firebase/app';
import { usePushNotificationListeners } from '@/core/notifications/handlers';
import { initializeRemoteConfig } from '@/core/remote-config/feature-flags';
import { AppProviders } from '@/providers/app-providers';

void SplashScreen.preventAutoHideAsync();
initializeFirebaseServices();

function RootNavigator() {
  const status = useAuthStore((s) => s.status);
  const [forceUpdate, setForceUpdate] = useState(false);

  useAutomaticScreenTracking();
  usePushNotificationListeners();

  useEffect(() => {
    void initializeAppCheck();
    void initializeRemoteConfig().then(() => {
      setForceUpdate(isForceUpdateRequired());
    });
  }, []);

  useEffect(() => {
    if (status !== 'loading') {
      void SplashScreen.hideAsync();
    }
  }, [status]);

  if (forceUpdate) {
    return <Redirect href="/force-update" />;
  }

  return (
    <>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(onboarding)" />
        <Stack.Screen name="(app)" />
        <Stack.Screen name="force-update" />
        <Stack.Screen name="+not-found" />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <AppProviders>
      <RootNavigator />
    </AppProviders>
  );
}
