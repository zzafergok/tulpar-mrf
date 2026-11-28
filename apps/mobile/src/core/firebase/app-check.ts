import { getApp } from '@react-native-firebase/app';
import {
  initializeAppCheck as initFirebaseAppCheck,
  ReactNativeFirebaseAppCheckProvider,
} from '@react-native-firebase/app-check';
import { isDev } from '@/config/env';
import { logger } from '@/core/logger/logger';

export async function initializeAppCheck(): Promise<void> {
  try {
    const provider = new ReactNativeFirebaseAppCheckProvider();
    provider.configure({
      android: {
        provider: isDev ? 'debug' : 'playIntegrity',
      },
      apple: {
        provider: isDev ? 'debug' : 'appAttestWithDeviceCheckFallback',
      },
    });

    initFirebaseAppCheck(getApp(), {
      provider,
      isTokenAutoRefreshEnabled: true,
    });
  } catch (error) {
    logger.warn('App Check initialization skipped or failed', {
      error: error instanceof Error ? error.message : String(error),
    });
  }
}
