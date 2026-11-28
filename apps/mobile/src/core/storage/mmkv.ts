import { createMMKV } from 'react-native-mmkv';
import type { StateStorage } from 'zustand/middleware';

export const appStorage = createMMKV({
  id: 'tulpar-mrf-storage',
});

export const STORAGE_KEYS = {
  THEME_PREFERENCE: 'app.themePreference',
  LOCALE: 'app.locale',
  ONBOARDING_COMPLETED: 'app.onboardingCompleted',
  ANALYTICS_CONSENT: 'app.analyticsConsent',
} as const;

export const zustandMMKVStorage: StateStorage = {
  getItem: (name) => appStorage.getString(name) ?? null,
  setItem: (name, value) => {
    appStorage.set(name, value);
  },
  removeItem: (name) => {
    appStorage.remove(name);
  },
};

export const queryAsyncMMKVStorage = {
  getItem: async (key: string): Promise<string | null> => appStorage.getString(key) ?? null,
  setItem: async (key: string, value: string): Promise<void> => {
    appStorage.set(key, value);
  },
  removeItem: async (key: string): Promise<void> => {
    appStorage.remove(key);
  },
};
