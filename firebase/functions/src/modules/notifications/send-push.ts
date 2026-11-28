import { onCall } from 'firebase-functions/v2/https';
import {
  SendPushInputSchema,
  SendPushOutputSchema,
  userDevicesCollectionPath,
} from '@tulpar-mrf/shared';
import { FUNCTIONS_REGION, isEmulatorEnvironment } from '../../config/index.js';
import { adminDb, adminMessaging } from '../../core/admin.js';
import { requireRole } from '../../core/auth-guard.js';
import { logger } from '../../core/logger.js';
import { validateInput } from '../../core/validate.js';

const INVALID_TOKEN_CODES = new Set([
  'messaging/registration-token-not-registered',
  'messaging/invalid-registration-token',
]);

export const sendPush = onCall(
  {
    region: FUNCTIONS_REGION,
    enforceAppCheck: !isEmulatorEnvironment(),
  },
  async (request) => {
    requireRole(request, 'admin');
    const input = validateInput(SendPushInputSchema, request.data);

    const snapshot = await adminDb.collection(userDevicesCollectionPath(input.uid)).get();
    if (snapshot.empty) {
      return SendPushOutputSchema.parse({ sentCount: 0, removedInvalidTokens: 0 });
    }

    const tokens = snapshot.docs.map((docSnap) => docSnap.id);
    const response = await adminMessaging.sendEachForMulticast({
      tokens,
      notification: {
        title: input.title,
        body: input.body,
      },
      data: input.data,
    });

    const staleDeletes: Promise<unknown>[] = [];
    response.responses.forEach((item, index) => {
      const code = item.error?.code;
      const tokenId = tokens[index];
      if (!item.success && code && INVALID_TOKEN_CODES.has(code) && tokenId) {
        staleDeletes.push(
          adminDb.doc(`${userDevicesCollectionPath(input.uid)}/${tokenId}`).delete(),
        );
      }
    });

    await Promise.all(staleDeletes);
    logger.info('Dispatched multicast push notification', {
      uid: input.uid,
      sentCount: response.successCount,
      removedInvalidTokens: staleDeletes.length,
    });

    return SendPushOutputSchema.parse({
      sentCount: response.successCount,
      removedInvalidTokens: staleDeletes.length,
    });
  },
);
