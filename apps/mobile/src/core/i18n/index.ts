import { getLocales } from 'expo-localization';
import { createInstance } from 'i18next';
import { initReactI18next } from 'react-i18next';
import { appStorage, STORAGE_KEYS } from '@/core/storage/mmkv';

import enAuth from './locales/en/auth.json';
import enCommon from './locales/en/common.json';
import enErrors from './locales/en/errors.json';
import enSettings from './locales/en/settings.json';
import trAuth from './locales/tr/auth.json';
import trCommon from './locales/tr/common.json';
import trErrors from './locales/tr/errors.json';
import trSettings from './locales/tr/settings.json';

export const SUPPORTED_LOCALES = ['tr', 'en'] as const;
export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number];

function resolveInitialLocale(): SupportedLocale {
  const saved = appStorage.getString(STORAGE_KEYS.LOCALE);
  if (saved === 'tr' || saved === 'en') {
    return saved;
  }

  const deviceCode = getLocales()[0]?.languageCode;
  if (deviceCode === 'en') {
    return 'en';
  }
  return 'tr';
}

export const i18n = createInstance();

void i18n.use(initReactI18next).init({
  lng: resolveInitialLocale(),
  fallbackLng: 'en',
  ns: ['common', 'auth', 'errors', 'settings'],
  defaultNS: 'common',
  resources: {
    tr: {
      common: trCommon,
      auth: trAuth,
      errors: trErrors,
      settings: trSettings,
    },
    en: {
      common: enCommon,
      auth: enAuth,
      errors: enErrors,
      settings: enSettings,
    },
  },
  interpolation: {
    escapeValue: false,
  },
});

export async function setAppLocale(locale: SupportedLocale): Promise<void> {
  appStorage.set(STORAGE_KEYS.LOCALE, locale);
  await i18n.changeLanguage(locale);
}
