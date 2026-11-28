import { onCall } from 'firebase-functions/v2/https';
import {
  DeleteAccountInputSchema,
  DeleteAccountOutputSchema,
  userDocPath,
} from '@tulpar-mrf/shared';
import { FUNCTIONS_REGION, isEmulatorEnvironment } from '../../config/index.js';
import { adminAuth, adminDb } from '../../core/admin.js';
import { requireAuth } from '../../core/auth-guard.js';
import { logger } from '../../core/logger.js';
import { validateInput } from '../../core/validate.js';

export const deleteAccount = onCall(
  {
    region: FUNCTIONS_REGION,
    enforceAppCheck: !isEmulatorEnvironment(),
  },
  async (request) => {
    const uid = requireAuth(request);
    const input = validateInput(DeleteAccountInputSchema, request.data ?? {});

    logger.info('Deleting account via callable', { uid, reason: input.reason ?? null });

    await adminDb.recursiveDelete(adminDb.doc(userDocPath(uid)));
    await adminAuth.deleteUser(uid);

    return DeleteAccountOutputSchema.parse({ ok: true });
  },
);
