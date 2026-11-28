import { defineSecret, defineString } from 'firebase-functions/params';

export const FUNCTIONS_REGION = 'europe-west1';

export const firebaseRegionParam = defineString('FIREBASE_REGION', {
  default: FUNCTIONS_REGION,
});

export const revenueCatWebhookSecret = defineSecret('REVENUECAT_WEBHOOK_SECRET');

export const isEmulatorEnvironment = (): boolean =>
  process.env.FUNCTIONS_EMULATOR === 'true' || Boolean(process.env.FIRESTORE_EMULATOR_HOST);
