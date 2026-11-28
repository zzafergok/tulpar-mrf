import * as functionsV1 from 'firebase-functions/v1';
import { userDocPath, userPrivateEntitlementsPath } from '@tulpar-mrf/shared';
import { FUNCTIONS_REGION } from '../../config/index.js';
import { adminDb } from '../../core/admin.js';
import { logger } from '../../core/logger.js';

export const onUserCreated = functionsV1
  .region(FUNCTIONS_REGION)
  .auth.user()
  .onCreate(async (user) => {
    const now = Date.now();
    const fallbackName = user.email?.split('@')[0] ?? 'Tulpar User';

    await adminDb.doc(userDocPath(user.uid)).set(
      {
        uid: user.uid,
        email: user.email ?? null,
        displayName: (user.displayName ?? fallbackName).slice(0, 50),
        photoURL: user.photoURL ?? null,
        locale: 'tr',
        onboardingCompleted: false,
        createdAt: now,
        updatedAt: now,
      },
      { merge: true },
    );

    await adminDb.doc(userPrivateEntitlementsPath(user.uid)).set(
      {
        isActive: false,
        plan: 'free',
        productId: null,
        store: null,
        expiresAtMs: null,
        lastEventId: null,
        updatedAt: now,
      },
      { merge: true },
    );

    logger.info('Initialized user document and default entitlement', { uid: user.uid });
  });
