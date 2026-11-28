import { HttpsError, type CallableRequest } from 'firebase-functions/v2/https';
import type { UserRole } from '@tulpar-mrf/shared';

export function requireAuth<T>(request: CallableRequest<T>): string {
  if (!request.auth?.uid) {
    throw new HttpsError('unauthenticated', 'Authentication required.');
  }
  return request.auth.uid;
}

export function requireRole<T>(request: CallableRequest<T>, role: UserRole): string {
  const uid = requireAuth(request);
  const claimRole = request.auth?.token?.role;
  if (claimRole !== role) {
    throw new HttpsError('permission-denied', `Role '${role}' is required.`);
  }
  return uid;
}
