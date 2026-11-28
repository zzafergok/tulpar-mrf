import Constants from 'expo-constants';
import { z } from 'zod';

const EnvSchema = z.object({
  appVariant: z.enum(['development', 'staging', 'production']).default('development'),
  useEmulators: z.boolean().default(true),
  emulatorHost: z.string().min(1).default('127.0.0.1'),
  firebaseRegion: z.string().min(1).default('europe-west1'),
  revenueCatIosKey: z.string().default(''),
  revenueCatAndroidKey: z.string().default(''),
});

export const env = EnvSchema.parse(Constants.expoConfig?.extra ?? {});
export const isDev = env.appVariant === 'development';
export const isStaging = env.appVariant === 'staging';
export const isProd = env.appVariant === 'production';
