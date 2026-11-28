import { onSchedule } from 'firebase-functions/v2/scheduler';
import { COLLECTIONS } from '@tulpar-mrf/shared';
import { FUNCTIONS_REGION } from '../config/index.js';
import { adminDb } from '../core/admin.js';
import { logger } from '../core/logger.js';

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

export const cleanupExpiredWebhookEvents = onSchedule(
  {
    schedule: 'every 24 hours',
    region: FUNCTIONS_REGION,
  },
  async () => {
    const cutoff = Date.now() - THIRTY_DAYS_MS;
    const staleSnap = await adminDb
      .collection(COLLECTIONS.WEBHOOK_EVENTS)
      .where('processedAt', '<', cutoff)
      .limit(200)
      .get();

    if (staleSnap.empty) {
      logger.info('No stale webhook events to clean up.');
      return;
    }

    const batch = adminDb.batch();
    staleSnap.docs.forEach((docSnap) => batch.delete(docSnap.ref));
    await batch.commit();

    logger.info('Purged stale webhook events', { count: staleSnap.size });
  },
);
