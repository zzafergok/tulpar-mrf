import notifee, { AndroidImportance } from '@notifee/react-native';

export const DEFAULT_NOTIFICATION_CHANNEL_ID = 'tulpar_default';

export async function ensureNotificationChannels(): Promise<void> {
  await notifee.createChannel({
    id: DEFAULT_NOTIFICATION_CHANNEL_ID,
    name: 'General Notifications',
    importance: AndroidImportance.HIGH,
  });
}

export async function displayForegroundNotification(params: {
  title?: string;
  body?: string;
  data?: Record<string, string>;
}): Promise<void> {
  if (!params.title && !params.body) return;
  await ensureNotificationChannels();

  await notifee.displayNotification({
    title: params.title,
    body: params.body,
    data: params.data,
    android: {
      channelId: DEFAULT_NOTIFICATION_CHANNEL_ID,
      pressAction: { id: 'default' },
    },
  });
}
