const FIREBASE_ERROR_MAP: Record<string, string> = {
  'auth/invalid-credential': 'errors:auth.invalidCredential',
  'auth/wrong-password': 'errors:auth.invalidCredential',
  'auth/user-not-found': 'errors:auth.userNotFound',
  'auth/email-already-in-use': 'errors:auth.emailInUse',
  'auth/weak-password': 'errors:auth.weakPassword',
  'auth/too-many-requests': 'errors:auth.tooManyRequests',
  'auth/network-request-failed': 'errors:network',
  'auth/requires-recent-login': 'errors:auth.requiresRecentLogin',
  'firestore/permission-denied': 'errors:permissionDenied',
  'firestore/unavailable': 'errors:network',
  'functions/unauthenticated': 'errors:sessionExpired',
  'functions/permission-denied': 'errors:permissionDenied',
  'functions/invalid-argument': 'errors:validation',
};

export function toErrorKey(error: unknown): string {
  if (typeof error === 'object' && error !== null && 'code' in error) {
    const code = String((error as { code: unknown }).code);
    if (FIREBASE_ERROR_MAP[code]) {
      return FIREBASE_ERROR_MAP[code];
    }
  }

  return 'errors:unknown';
}
