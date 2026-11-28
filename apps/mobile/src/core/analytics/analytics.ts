import {
  getAnalytics,
  logEvent,
  logScreenView,
  setAnalyticsCollectionEnabled,
  setUserId,
} from '@react-native-firebase/analytics';
import { usePathname } from 'expo-router';
import { useEffect } from 'react';
import { logger } from '@/core/logger/logger';
import { appStorage, STORAGE_KEYS } from '@/core/storage/mmkv';
import { AnalyticsEvents, type AnalyticsEventName, type AnalyticsEventParams } from './events';

export const analytics = {
  hasConsent(): boolean {
    return appStorage.getBoolean(STORAGE_KEYS.ANALYTICS_CONSENT) ?? false;
  },

  async setConsent(granted: boolean): Promise<void> {
    appStorage.set(STORAGE_KEYS.ANALYTICS_CONSENT, granted);
    await setAnalyticsCollectionEnabled(getAnalytics(), granted);
  },

  async setUserId(uid: string | null): Promise<void> {
    if (!this.hasConsent()) return;
    await setUserId(getAnalytics(), uid);
  },

  async track<E extends AnalyticsEventName>(
    name: E,
    params: AnalyticsEventParams<E>,
  ): Promise<void> {
    if (!this.hasConsent()) return;

    const validated = AnalyticsEvents[name].parse(params) as Record<string, unknown>;
    try {
      await logEvent(getAnalytics(), name as never, validated as never);
    } catch (error) {
      logger.warn('Failed to log analytics event', { name, error: String(error) });
    }
  },

  async trackScreen(pathname: string): Promise<void> {
    if (!this.hasConsent()) return;
    try {
      await logScreenView(getAnalytics(), {
        screen_name: pathname,
        screen_class: pathname,
      });
    } catch (error) {
      logger.warn('Failed to track screen', { pathname, error: String(error) });
    }
  },
};

export function useAutomaticScreenTracking(): void {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname) {
      void analytics.trackScreen(pathname);
    }
  }, [pathname]);
}
