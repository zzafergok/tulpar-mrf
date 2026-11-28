import {
  AuthorizationStatus,
  getMessaging,
  getToken,
  requestPermission,
} from '@react-native-firebase/messaging';
import { RegisterDeviceInputSchema, userDeviceDocPath } from '@shared';
import * as Application from 'expo-application';
import { Platform } from 'react-native';
import { deleteDoc, setDoc, typedCollection } from '@/core/firebase/firestore';
import { logger } from '@/core/logger/logger';

export async function requestPushPermission(): Promise<boolean> {
  const status = await requestPermission(getMessaging());
  return status === AuthorizationStatus.AUTHORIZED || status === AuthorizationStatus.PROVISIONAL;
}

export async function syncDevicePushToken(uid: string): Promise<string | null> {
  try {
    const granted = await requestPushPermission();
    if (!granted) return null;

    const token = await getToken(getMessaging());
    if (!token) return null;

    const payload = RegisterDeviceInputSchema.parse({
      token,
      platform: Platform.OS === 'ios' ? 'ios' : 'android',
      appVersion: Application.nativeApplicationVersion ?? '1.0.0',
    });

    const devices = typedCollection(`users/${uid}/devices`, RegisterDeviceInputSchema);
    await setDoc(
      devices.doc(token),
      {
        ...payload,
        updatedAt: Date.now(),
      },
      { merge: true },
    );

    return token;
  } catch (error) {
    logger.warn('Failed to sync FCM token', { error: String(error) });
    return null;
  }
}

export async function unregisterDevicePushToken(uid: string): Promise<void> {
  try {
    const token = await getToken(getMessaging());
    if (!token) return;
    const devices = typedCollection(`users/${uid}/devices`, RegisterDeviceInputSchema);
    await deleteDoc(devices.doc(token));
  } catch (error) {
    logger.warn('Failed to delete device token on sign out', {
      path: userDeviceDocPath(uid, '<current>'),
      error: String(error),
    });
  }
}
