import { onCall } from 'firebase-functions/v2/https';
import { SetRoleInputSchema, SetRoleOutputSchema } from '@tulpar-mrf/shared';
import { FUNCTIONS_REGION, isEmulatorEnvironment } from '../../config/index.js';
import { adminAuth } from '../../core/admin.js';
import { requireRole } from '../../core/auth-guard.js';
import { logger } from '../../core/logger.js';
import { validateInput } from '../../core/validate.js';

export const setRole = onCall(
  {
    region: FUNCTIONS_REGION,
    enforceAppCheck: !isEmulatorEnvironment(),
  },
  async (request) => {
    requireRole(request, 'admin');
    const input = validateInput(SetRoleInputSchema, request.data);

    await adminAuth.setCustomUserClaims(input.uid, { role: input.role });
    logger.info('Updated user custom role claim', { targetUid: input.uid, role: input.role });

    return SetRoleOutputSchema.parse({
      ok: true,
      uid: input.uid,
      role: input.role,
    });
  },
);
