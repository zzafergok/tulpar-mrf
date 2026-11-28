import { getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

process.env.FIREBASE_AUTH_EMULATOR_HOST ??= `${process.env.FIREBASE_EMULATOR_HOST ?? '127.0.0.1'}:9099`;
process.env.FIRESTORE_EMULATOR_HOST ??= `${process.env.FIREBASE_EMULATOR_HOST ?? '127.0.0.1'}:8080`;

if (getApps().length === 0) {
  initializeApp({ projectId: 'tulpar-mrf-dev' });
}

const auth = getAuth();
const db = getFirestore();

async function ensureUser(params: {
  uid: string;
  email: string;
  password: string;
  displayName: string;
  role: 'user' | 'admin';
  plan: 'free' | 'pro';
}) {
  try {
    await auth.getUser(params.uid);
  } catch {
    await auth.createUser({
      uid: params.uid,
      email: params.email,
      password: params.password,
      displayName: params.displayName,
      emailVerified: true,
    });
  }

  await auth.setCustomUserClaims(params.uid, { role: params.role });
  const now = Date.now();

  await db.doc(`users/${params.uid}`).set(
    {
      uid: params.uid,
      email: params.email,
      displayName: params.displayName,
      photoURL: null,
      locale: 'tr',
      onboardingCompleted: true,
      createdAt: now,
      updatedAt: now,
    },
    { merge: true },
  );

  await db.doc(`users/${params.uid}/private/entitlements`).set(
    {
      isActive: params.plan === 'pro',
      plan: params.plan,
      productId: params.plan === 'pro' ? 'pro_monthly' : null,
      store: params.plan === 'pro' ? 'APP_STORE' : null,
      expiresAtMs: null,
      lastEventId: null,
      updatedAt: now,
    },
    { merge: true },
  );
}

async function main() {
  await ensureUser({
    uid: 'demo-user-1',
    email: 'demo@tulpar.dev',
    password: 'Password123!',
    displayName: 'Zafer Demo',
    role: 'user',
    plan: 'free',
  });

  await ensureUser({
    uid: 'admin-user-1',
    email: 'admin@tulpar.dev',
    password: 'Password123!',
    displayName: 'Tulpar Admin',
    role: 'admin',
    plan: 'pro',
  });

  console.info('Seeded Firebase emulators with demo@tulpar.dev and admin@tulpar.dev');
}

main().catch((error) => {
  console.error('Emulator seed failed:', error);
  process.exit(1);
});
