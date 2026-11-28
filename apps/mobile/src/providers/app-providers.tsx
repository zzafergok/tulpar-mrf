import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import React from 'react';
import { I18nextProvider } from 'react-i18next';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import '@/theme';
import { OfflineBanner } from '@/components/feedback/OfflineBanner';
import { ToastViewport } from '@/components/ui/Toast';
import { useAppForeground } from '@/core/app-state/use-app-foreground';
import { useAuthListener } from '@/core/auth/use-auth-listener';
import { AppErrorBoundary } from '@/core/errors/error-boundary';
import { i18n } from '@/core/i18n';
import { queryClient, queryPersister } from '@/core/query/query-client';

function RuntimeEffects({ children }: { children: React.ReactNode }) {
  useAuthListener();
  useAppForeground();
  return <>{children}</>;
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AppErrorBoundary>
          <I18nextProvider i18n={i18n}>
            <PersistQueryClientProvider
              client={queryClient}
              persistOptions={{ persister: queryPersister }}
            >
              <BottomSheetModalProvider>
                <RuntimeEffects>
                  <OfflineBanner />
                  {children}
                  <ToastViewport />
                </RuntimeEffects>
              </BottomSheetModalProvider>
            </PersistQueryClientProvider>
          </I18nextProvider>
        </AppErrorBoundary>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
