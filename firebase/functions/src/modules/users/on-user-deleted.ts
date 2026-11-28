import * as functionsV1 from 'firebase-functions/v1';
import { userDocPath } from '@tulpar-mrf/shared';
import { FUNCTIONS_REGION } from '../../config/index.js';
import { adminDb } from '../../core/admin.js';
import { logger } from '../../core/logger.js';

export const onUserDeleted = functionsV1
  .region(FUNCTIONS_REGION)
  .auth.user()
  .onDelete(async (user) => {
    await adminDb.recursiveDelete(adminDb.doc(userDocPath(user.uid)));
    logger.info('Cleaned up user Firestore tree after auth deletion', { uid: user.uid });
  });
