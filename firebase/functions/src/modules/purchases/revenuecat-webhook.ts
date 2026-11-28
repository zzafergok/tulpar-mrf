import { onRequest } from 'firebase-functions/v2/https';
import {
  EntitlementSchema,
  RevenueCatWebhookPayloadSchema,
  userPrivateEntitlementsPath,
  webhookEventDocPath,
} from '@tulpar-mrf/shared';
import { FUNCTIONS_REGION, revenueCatWebhookSecret } from '../../config/index.js';
import { adminDb } from '../../core/admin.js';
import { logger } from '../../core/logger.js';

const ACTIVE_EVENT_TYPES = new Set([
  'INITIAL_PURCHASE',
  'RENEWAL',
  'UNCANCELLATION',
  'PRODUCT_CHANGE',
  'NON_RENEWING_PURCHASE',
]);

export const revenueCatWebhook = onRequest(
  {
    region: FUNCTIONS_REGION,
    secrets: [revenueCatWebhookSecret],
  },
  async (req, res) => {
    if (req.method !== 'POST') {
      res.status(405).json({ error: 'Method Not Allowed' });
      return;
    }

    const expectedSecret = process.env.REVENUECAT_WEBHOOK_SECRET || revenueCatWebhookSecret.value();
    const authHeader = req.headers.authorization;
    if (!expectedSecret || authHeader !== `Bearer ${expectedSecret}`) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const parsed = RevenueCatWebhookPayloadSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid webhook payload', issues: parsed.error.issues });
      return;
    }

    const { event } = parsed.data;
    const eventRef = adminDb.doc(webhookEventDocPath(event.id));
    const entitlementRef = adminDb.doc(userPrivateEntitlementsPath(event.app_user_id));

    const alreadyProcessed = await adminDb.runTransaction(async (tx) => {
      const existing = await tx.get(eventRef);
      if (existing.exists) {
        return true;
      }

      const now = Date.now();
      const isActive = ACTIVE_EVENT_TYPES.has(event.type);
      const entitlement = EntitlementSchema.parse({
        isActive,
        plan: isActive ? 'pro' : 'free',
        productId: event.product_id ?? null,
        store: event.store ?? null,
        expiresAtMs: event.expiration_at_ms ?? null,
        lastEventId: event.id,
        updatedAt: now,
      });

      tx.set(eventRef, {
        id: event.id,
        type: event.type,
        appUserId: event.app_user_id,
        processedAt: now,
      });
      tx.set(entitlementRef, entitlement, { merge: true });
      return false;
    });

    logger.info('Processed RevenueCat webhook event', {
      eventId: event.id,
      type: event.type,
      uid: event.app_user_id,
      duplicate: alreadyProcessed,
    });

    res.status(200).json({ ok: true, duplicate: alreadyProcessed });
  },
);
