import notifee, { EventType } from '@notifee/react-native';
import {
  getInitialNotification,
  getMessaging,
  onMessage,
  onNotificationOpenedApp,
  onTokenRefresh,
  type RemoteMessage,
} from '@react-native-firebase/messaging';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { useAuthStore } from '@/core/auth/auth.store';
import { syncDevicePushToken } from './messaging';
import { displayForegroundNotification } from './notifee';

export function usePushNotificationListeners(): void {
  const router = useRouter();
  const uid = useAuthStore((s) => s.user?.uid ?? null);

  useEffect(() => {
    const navigateFromData = (data?: Record<string, unknown>) => {
      const route = typeof data?.route === 'string' ? data.route : null;
      if (route && route.startsWith('/')) {
        router.push(route as never);
      }
    };

    const messagingInstance = getMessaging();

    const unsubForeground = onMessage(messagingInstance, async (remoteMessage: RemoteMessage) => {
      await displayForegroundNotification({
        title: remoteMessage.notification?.title,
        body: remoteMessage.notification?.body,
        data: Object.fromEntries(
          Object.entries(remoteMessage.data ?? {}).map(([k, v]) => [k, String(v)]),
        ),
      });
    });

    const unsubNotifee = notifee.onForegroundEvent(({ type, detail }) => {
      if (type === EventType.PRESS) {
        navigateFromData(detail.notification?.data);
      }
    });

    const unsubOpenedApp = onNotificationOpenedApp(
      messagingInstance,
      (remoteMessage: RemoteMessage) => {
        navigateFromData(remoteMessage.data);
      },
    );

    void getInitialNotification(messagingInstance).then((initial: RemoteMessage | null) => {
      if (initial) {
        navigateFromData(initial.data);
      }
    });

    const unsubRefresh = onTokenRefresh(messagingInstance, () => {
      if (uid) {
        void syncDevicePushToken(uid);
      }
    });

    return () => {
      unsubForeground();
      unsubNotifee();
      unsubOpenedApp();
      unsubRefresh();
    };
  }, [router, uid]);
}
