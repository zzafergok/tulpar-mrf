import type React from 'react';

jest.mock('react-native-mmkv', () => {
  const stores = new Map<string, Map<string, unknown>>();
  return {
    createMMKV: ({ id = 'default' }: { id?: string } = {}) => {
      if (!stores.has(id)) {
        stores.set(id, new Map<string, unknown>());
      }
      const map = stores.get(id)!;
      return {
        getString: (k: string) =>
          typeof map.get(k) === 'string' ? (map.get(k) as string) : undefined,
        getBoolean: (k: string) =>
          typeof map.get(k) === 'boolean' ? (map.get(k) as boolean) : undefined,
        getNumber: (k: string) =>
          typeof map.get(k) === 'number' ? (map.get(k) as number) : undefined,
        set: (k: string, v: unknown) => map.set(k, v),
        remove: (k: string) => map.delete(k),
        clearAll: () => map.clear(),
        contains: (k: string) => map.has(k),
      };
    },
  };
});

jest.mock('expo-constants', () => ({
  __esModule: true,
  default: {
    expoConfig: {
      version: '1.0.0',
      extra: {
        appVariant: 'development',
        useEmulators: true,
        emulatorHost: '127.0.0.1',
        firebaseRegion: 'europe-west1',
        revenueCatIosKey: 'appl_test_key',
        revenueCatAndroidKey: 'goog_test_key',
      },
    },
  },
}));

jest.mock('expo-localization', () => ({
  getLocales: () => [{ languageCode: 'tr', regionCode: 'TR' }],
}));

jest.mock('expo-secure-store', () => {
  const store = new Map<string, string>();
  return {
    getItemAsync: jest.fn(async (key: string) => store.get(key) ?? null),
    setItemAsync: jest.fn(async (key: string, value: string) => {
      store.set(key, value);
    }),
    deleteItemAsync: jest.fn(async (key: string) => {
      store.delete(key);
    }),
  };
});

jest.mock('@react-native-community/netinfo', () => ({
  addEventListener: jest.fn(() => jest.fn()),
  fetch: jest.fn(async () => ({ isConnected: true, isInternetReachable: true })),
}));

jest.mock('@react-native-google-signin/google-signin', () => ({
  GoogleSignin: {
    configure: jest.fn(),
    hasPlayServices: jest.fn(async () => true),
    signIn: jest.fn(async () => ({ data: { idToken: 'mock-google-id-token' } })),
    signOut: jest.fn(async () => {}),
  },
}));

jest.mock('expo-apple-authentication', () => ({
  AppleAuthenticationScope: { FULL_NAME: 0, EMAIL: 1 },
  signInAsync: jest.fn(async () => ({ identityToken: 'mock-apple-id-token' })),
}));

jest.mock('expo-crypto', () => ({
  CryptoDigestAlgorithm: { SHA256: 'SHA-256' },
  randomUUID: jest.fn(() => '00000000-0000-4000-8000-000000000000'),
  digestStringAsync: jest.fn(async () => 'hashed-nonce'),
}));

jest.mock('expo-application', () => ({
  nativeApplicationVersion: '1.0.0',
  nativeBuildVersion: '1',
}));

jest.mock('expo-updates', () => ({
  isEnabled: false,
  isEmbeddedLaunch: true,
  channel: 'development',
  runtimeVersion: '1.0.0',
  checkForUpdateAsync: jest.fn(async () => ({ isAvailable: false })),
  fetchUpdateAsync: jest.fn(async () => ({ isNew: false })),
  reloadAsync: jest.fn(async () => {}),
}));

jest.mock('expo-tracking-transparency', () => ({
  requestTrackingPermissionsAsync: jest.fn(async () => ({ status: 'granted' })),
}));

jest.mock('@react-native-firebase/app', () => ({
  getApp: jest.fn(() => ({ name: '[DEFAULT]' })),
  getApps: jest.fn(() => [{ name: '[DEFAULT]' }]),
  initializeApp: jest.fn(async () => ({ name: '[DEFAULT]' })),
}));

jest.mock('@react-native-firebase/auth', () => {
  const authMock = {
    currentUser: null,
  };
  return {
    getAuth: jest.fn(() => authMock),
    connectAuthEmulator: jest.fn(),
    onAuthStateChanged: jest.fn(() => jest.fn()),
    signInWithEmailAndPassword: jest.fn(),
    createUserWithEmailAndPassword: jest.fn(),
    updateProfile: jest.fn(),
    sendEmailVerification: jest.fn(),
    sendPasswordResetEmail: jest.fn(),
    signInAnonymously: jest.fn(),
    signInWithCredential: jest.fn(),
    linkWithCredential: jest.fn(),
    signOut: jest.fn(async () => {}),
    GoogleAuthProvider: { credential: jest.fn() },
    AppleAuthProvider: { credential: jest.fn() },
    EmailAuthProvider: { credential: jest.fn() },
  };
});

jest.mock('@react-native-firebase/firestore', () => ({
  CACHE_SIZE_UNLIMITED: -1,
  getFirestore: jest.fn(() => ({})),
  initializeFirestore: jest.fn(() => ({})),
  connectFirestoreEmulator: jest.fn(),
  collection: jest.fn(() => ({})),
  doc: jest.fn(() => ({})),
  getDoc: jest.fn(),
  getDocs: jest.fn(),
  setDoc: jest.fn(),
  updateDoc: jest.fn(),
  deleteDoc: jest.fn(),
  onSnapshot: jest.fn(() => jest.fn()),
  query: jest.fn(),
  limit: jest.fn(),
  serverTimestamp: jest.fn(() => Date.now()),
}));

jest.mock('@react-native-firebase/functions', () => ({
  getFunctions: jest.fn(() => ({})),
  connectFunctionsEmulator: jest.fn(),
  httpsCallable: jest.fn(() => jest.fn(async () => ({ data: { ok: true } }))),
}));

jest.mock('@react-native-firebase/storage', () => ({
  getStorage: jest.fn(() => ({})),
  connectStorageEmulator: jest.fn(),
  ref: jest.fn(() => ({})),
  putFile: jest.fn(),
  getDownloadURL: jest.fn(async () => 'https://example.com/file.png'),
}));

jest.mock('@react-native-firebase/messaging', () => ({
  AuthorizationStatus: { AUTHORIZED: 1, PROVISIONAL: 2 },
  getMessaging: jest.fn(() => ({})),
  requestPermission: jest.fn(async () => 1),
  getToken: jest.fn(async () => 'mock-fcm-token-123456'),
  onTokenRefresh: jest.fn(() => jest.fn()),
  onMessage: jest.fn(() => jest.fn()),
  onNotificationOpenedApp: jest.fn(() => jest.fn()),
  getInitialNotification: jest.fn(async () => null),
}));

jest.mock('@react-native-firebase/crashlytics', () => ({
  getCrashlytics: jest.fn(() => ({})),
  setCrashlyticsCollectionEnabled: jest.fn(async () => null),
  setUserId: jest.fn(async () => null),
  log: jest.fn(),
  recordError: jest.fn(),
}));

jest.mock('@react-native-firebase/analytics', () => ({
  getAnalytics: jest.fn(() => ({})),
  setAnalyticsCollectionEnabled: jest.fn(async () => {}),
  logEvent: jest.fn(async () => {}),
  logScreenView: jest.fn(async () => {}),
  setUserId: jest.fn(async () => {}),
}));

jest.mock('@react-native-firebase/remote-config', () => ({
  getRemoteConfig: jest.fn(() => ({ defaultConfig: {} })),
  fetchAndActivate: jest.fn(async () => true),
  getValue: jest.fn(() => ({
    asBoolean: () => false,
    asString: () => '1.0.0',
    asNumber: () => 0,
  })),
}));

jest.mock('@react-native-firebase/app-check', () => ({
  ReactNativeFirebaseAppCheckProvider: jest.fn(() => ({
    configure: jest.fn(),
  })),
  initializeAppCheck: jest.fn(() => ({})),
}));

jest.mock('@notifee/react-native', () => ({
  __esModule: true,
  AndroidImportance: { HIGH: 4 },
  EventType: { PRESS: 1 },
  default: {
    createChannel: jest.fn(async () => 'default'),
    displayNotification: jest.fn(async () => {}),
    onForegroundEvent: jest.fn(() => jest.fn()),
    onBackgroundEvent: jest.fn(),
  },
}));

jest.mock('react-native-purchases', () => ({
  __esModule: true,
  LOG_LEVEL: { DEBUG: 'DEBUG', ERROR: 'ERROR' },
  default: {
    setLogLevel: jest.fn(),
    configure: jest.fn(),
    logIn: jest.fn(async () => ({})),
    logOut: jest.fn(async () => ({})),
    getOfferings: jest.fn(async () => ({ current: null })),
    purchasePackage: jest.fn(),
    restorePurchases: jest.fn(async () => ({ entitlements: { active: {} } })),
    getCustomerInfo: jest.fn(async () => ({ entitlements: { active: {} } })),
  },
}));

jest.mock('expo-router', () => ({
  Redirect: () => null,
  Stack: Object.assign(({ children }: { children?: React.ReactNode }) => children ?? null, {
    Screen: () => null,
  }),
  Tabs: Object.assign(({ children }: { children?: React.ReactNode }) => children ?? null, {
    Screen: () => null,
  }),
  useRouter: () => ({ push: jest.fn(), replace: jest.fn(), back: jest.fn() }),
  usePathname: () => '/',
  Link: ({ children }: { children?: React.ReactNode }) => children ?? null,
}));

jest.mock('react-native-unistyles', () => {
  const { StyleSheet } = require('react-native');
  return {
    StyleSheet: {
      create: (fnOrObj: unknown) =>
        typeof fnOrObj === 'function'
          ? (fnOrObj as CallableFunction)(require('./src/theme/light').lightTheme)
          : StyleSheet.create(fnOrObj),
      configure: jest.fn(),
    },
    UnistylesRuntime: {
      setTheme: jest.fn(),
      setAdaptiveThemes: jest.fn(),
    },
  };
});
