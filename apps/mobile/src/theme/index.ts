import { StyleSheet, UnistylesRuntime } from 'react-native-unistyles';
import { appStorage, STORAGE_KEYS } from '@/core/storage/mmkv';
import { darkTheme } from './dark';
import { lightTheme } from './light';

export type ThemePreference = 'system' | 'light' | 'dark';

export const appThemes = {
  light: lightTheme,
  dark: darkTheme,
};

type AppThemes = typeof appThemes;

declare module 'react-native-unistyles' {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  export interface UnistylesThemes extends AppThemes {}
}

const savedTheme = appStorage.getString(STORAGE_KEYS.THEME_PREFERENCE) as
  ThemePreference | undefined;

StyleSheet.configure({
  themes: appThemes,
  settings:
    savedTheme === 'light' || savedTheme === 'dark'
      ? { initialTheme: savedTheme }
      : { adaptiveThemes: true },
});

export function setThemePreference(preference: ThemePreference): void {
  appStorage.set(STORAGE_KEYS.THEME_PREFERENCE, preference);
  if (preference === 'system') {
    UnistylesRuntime.setAdaptiveThemes(true);
  } else {
    UnistylesRuntime.setAdaptiveThemes(false);
    UnistylesRuntime.setTheme(preference);
  }
}

export function getThemePreference(): ThemePreference {
  const value = appStorage.getString(STORAGE_KEYS.THEME_PREFERENCE);
  if (value === 'light' || value === 'dark' || value === 'system') {
    return value;
  }
  return 'system';
}
