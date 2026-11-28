import { getAuth, onAuthStateChanged, type User } from '@react-native-firebase/auth';
import {
  getCrashlytics,
  setUserId as setCrashlyticsUserId,
} from '@react-native-firebase/crashlytics';
import { useEffect } from 'react';
import { analytics } from '@/core/analytics/analytics';
import { syncDevicePushToken } from '@/core/notifications/messaging';
import { identifyRevenueCatUser } from '@/core/purchases/revenuecat';
import { mapFirebaseUser } from './auth.service';
import { useAuthStore } from './auth.store';

export function useAuthListener(): void {
  const setSession = useAuthStore((s) => s.setSession);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(getAuth(), (firebaseUser: User | null) => {
      const mapped = mapFirebaseUser(firebaseUser);
      setSession(mapped);

      if (mapped) {
        void setCrashlyticsUserId(getCrashlytics(), mapped.uid);
        void analytics.setUserId(mapped.uid);
        void identifyRevenueCatUser(mapped.uid);
        void syncDevicePushToken(mapped.uid);
      } else {
        void setCrashlyticsUserId(getCrashlytics(), '');
        void analytics.setUserId(null);
      }
    });

    return unsubscribe;
  }, [setSession]);
}
