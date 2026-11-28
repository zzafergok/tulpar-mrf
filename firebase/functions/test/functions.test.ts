import { SetRoleInputSchema } from '@tulpar-mrf/shared';
import { getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { beforeAll, describe, expect, it } from 'vitest';
import { requireAuth, requireRole } from '../src/core/auth-guard.js';
import { validateInput } from '../src/core/validate.js';

describe('Cloud Functions core guards & emulator integration', () => {
  beforeAll(() => {
    process.env.FIREBASE_AUTH_EMULATOR_HOST ??= '127.0.0.1:9099';
    process.env.FIRESTORE_EMULATOR_HOST ??= '127.0.0.1:8080';
    if (getApps().length === 0) {
      initializeApp({ projectId: 'tulpar-mrf-dev' });
    }
  });

  it('rejects unauthenticated requests and non-admin callers', () => {
    expect(() => requireAuth({ auth: undefined } as never)).toThrow();
    expect(() =>
      requireRole({ auth: { uid: 'u1', token: { role: 'user' } } } as never, 'admin'),
    ).toThrow();
    expect(
      requireRole({ auth: { uid: 'admin-1', token: { role: 'admin' } } } as never, 'admin'),
    ).toBe('admin-1');
  });

  it('validates callable inputs with shared Zod schemas', () => {
    expect(validateInput(SetRoleInputSchema, { uid: 'u1', role: 'admin' })).toEqual({
      uid: 'u1',
      role: 'admin',
    });
    expect(() => validateInput(SetRoleInputSchema, { uid: '', role: 'invalid' })).toThrow();
  });

  it('creates auth user and reads seeded/written Firestore profile via Admin SDK', async () => {
    const uid = `fn-test-${Date.now()}`;
    const auth = getAuth();
    const db = getFirestore();

    await auth.createUser({
      uid,
      email: `${uid}@tulpar.dev`,
      password: 'Password123!',
      displayName: 'Functions Test',
    });

    await db.doc(`users/${uid}`).set({
      uid,
      email: `${uid}@tulpar.dev`,
      displayName: 'Functions Test',
      photoURL: null,
      locale: 'tr',
      onboardingCompleted: false,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });

    const snap = await db.doc(`users/${uid}`).get();
    expect(snap.exists).toBe(true);
    expect(snap.data()?.displayName).toBe('Functions Test');

    await db.recursiveDelete(db.doc(`users/${uid}`));
    await auth.deleteUser(uid);
  });
});
