import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import { deleteDoc, doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';

const __dirname = dirname(fileURLToPath(import.meta.url));
const RULES_PATH = resolve(__dirname, '../../firestore.rules');

describe('Firestore Security Rules', () => {
  let testEnv: RulesTestEnvironment;

  beforeAll(async () => {
    testEnv = await initializeTestEnvironment({
      projectId: 'tulpar-mrf-dev',
      firestore: {
        rules: readFileSync(RULES_PATH, 'utf8'),
        host: process.env.FIREBASE_EMULATOR_HOST ?? '127.0.0.1',
        port: 8080,
      },
    });
  });

  afterAll(async () => {
    await testEnv.cleanup();
  });

  beforeEach(async () => {
    await testEnv.clearFirestore();
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      const db = ctx.firestore();
      await setDoc(doc(db, 'users/alice'), {
        uid: 'alice',
        email: 'alice@tulpar.dev',
        displayName: 'Alice',
        photoURL: null,
        locale: 'tr',
        onboardingCompleted: true,
        createdAt: 1700000000000,
        updatedAt: 1700000000000,
      });
      await setDoc(doc(db, 'users/alice/private/entitlements'), {
        isActive: true,
        plan: 'pro',
        productId: 'pro_monthly',
        updatedAt: 1700000000000,
      });
      await setDoc(doc(db, 'users/bob'), {
        uid: 'bob',
        email: 'bob@tulpar.dev',
        displayName: 'Bob',
        photoURL: null,
        locale: 'en',
        onboardingCompleted: false,
        createdAt: 1700000000000,
        updatedAt: 1700000000000,
      });
    });
  });

  it('allows owner and admin to read user profile, denies other users', async () => {
    const aliceDb = testEnv.authenticatedContext('alice').firestore();
    const bobDb = testEnv.authenticatedContext('bob').firestore();
    const adminDb = testEnv.authenticatedContext('admin-1', { role: 'admin' }).firestore();

    await assertSucceeds(getDoc(doc(aliceDb, 'users/alice')));
    await assertSucceeds(getDoc(doc(adminDb, 'users/alice')));
    await assertFails(getDoc(doc(bobDb, 'users/alice')));
  });

  it('denies client creation and deletion of user documents', async () => {
    const charlieDb = testEnv.authenticatedContext('charlie').firestore();
    const aliceDb = testEnv.authenticatedContext('alice').firestore();

    await assertFails(
      setDoc(doc(charlieDb, 'users/charlie'), {
        uid: 'charlie',
        displayName: 'Charlie',
        locale: 'tr',
        onboardingCompleted: false,
      }),
    );
    await assertFails(deleteDoc(doc(aliceDb, 'users/alice')));
  });

  it('allows safe profile field updates and blocks protected field tampering', async () => {
    const aliceDb = testEnv.authenticatedContext('alice').firestore();

    await assertSucceeds(
      updateDoc(doc(aliceDb, 'users/alice'), {
        displayName: 'Alice Updated',
        locale: 'en',
        updatedAt: Date.now(),
      }),
    );

    await assertFails(
      updateDoc(doc(aliceDb, 'users/alice'), {
        uid: 'spoofed-uid',
        updatedAt: Date.now(),
      }),
    );

    await assertFails(
      updateDoc(doc(aliceDb, 'users/alice'), {
        email: 'hacked@tulpar.dev',
        updatedAt: Date.now(),
      }),
    );
  });

  it('allows owner to read entitlements but denies any client writes', async () => {
    const aliceDb = testEnv.authenticatedContext('alice').firestore();
    const bobDb = testEnv.authenticatedContext('bob').firestore();

    await assertSucceeds(getDoc(doc(aliceDb, 'users/alice/private/entitlements')));
    await assertFails(getDoc(doc(bobDb, 'users/alice/private/entitlements')));
    await assertFails(
      setDoc(doc(aliceDb, 'users/alice/private/entitlements'), {
        isActive: true,
        plan: 'pro',
        updatedAt: Date.now(),
      }),
    );
  });

  it('allows owner to manage their push devices and blocks other users', async () => {
    const aliceDb = testEnv.authenticatedContext('alice').firestore();
    const bobDb = testEnv.authenticatedContext('bob').firestore();

    await assertSucceeds(
      setDoc(doc(aliceDb, 'users/alice/devices/token-1234567890'), {
        token: 'token-1234567890',
        platform: 'ios',
        appVersion: '1.0.0',
        updatedAt: Date.now(),
      }),
    );
    await assertFails(
      setDoc(doc(bobDb, 'users/alice/devices/token-1234567890'), {
        token: 'token-1234567890',
        platform: 'android',
        appVersion: '1.0.0',
        updatedAt: Date.now(),
      }),
    );
  });
});
