import { getApp } from '@react-native-firebase/app';
import { connectAuthEmulator, getAuth } from '@react-native-firebase/auth';
import {
  getCrashlytics,
  setCrashlyticsCollectionEnabled,
} from '@react-native-firebase/crashlytics';
import {
  CACHE_SIZE_UNLIMITED,
  connectFirestoreEmulator,
  initializeFirestore,
} from '@react-native-firebase/firestore';
import { connectFunctionsEmulator, getFunctions } from '@react-native-firebase/functions';
import { connectStorageEmulator, getStorage } from '@react-native-firebase/storage';
import { Platform } from 'react-native';
import { env, isDev } from '@/config/env';
import { logger } from '@/core/logger/logger';

let initialized = false;

export function initializeFirebaseServices(): void {
  if (initialized) {
    return;
  }
  initialized = true;

  const app = getApp();
  const db = initializeFirestore(app, {
    persistence: true,
    cacheSizeBytes: CACHE_SIZE_UNLIMITED,
  });

  void setCrashlyticsCollectionEnabled(getCrashlytics(app), !isDev);

  if (env.useEmulators) {
    const host =
      Platform.OS === 'android' && env.emulatorHost === '127.0.0.1' ? '10.0.2.2' : env.emulatorHost;

    connectAuthEmulator(getAuth(app), `http://${host}:9099`);
    connectFirestoreEmulator(db, host, 8080);
    connectFunctionsEmulator(getFunctions(app, env.firebaseRegion), host, 5001);
    connectStorageEmulator(getStorage(app), host, 9199);

    logger.info('Connected React Native Firebase SDK to local emulators', { host });
  }
}
