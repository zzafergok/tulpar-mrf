import { Platform } from 'react-native';
import Purchases, { LOG_LEVEL } from 'react-native-purchases';
import { env, isDev } from '@/config/env';
import { logger } from '@/core/logger/logger';

let configured = false;

export function configureRevenueCat(): void {
  if (configured) return;

  const apiKey = Platform.OS === 'ios' ? env.revenueCatIosKey : env.revenueCatAndroidKey;
  if (!apiKey) {
    logger.warn('RevenueCat API key is missing for this platform.');
    return;
  }

  Purchases.setLogLevel(isDev ? LOG_LEVEL.DEBUG : LOG_LEVEL.ERROR);
  Purchases.configure({ apiKey });
  configured = true;
}

export async function identifyRevenueCatUser(uid: string): Promise<void> {
  configureRevenueCat();
  if (!configured) return;
  try {
    await Purchases.logIn(uid);
  } catch (error) {
    logger.warn('RevenueCat logIn skipped', { error: String(error) });
  }
}

export async function logoutRevenueCat(): Promise<void> {
  if (!configured) return;
  try {
    await Purchases.logOut();
  } catch (error) {
    logger.warn('RevenueCat logOut skipped', { error: String(error) });
  }
}
