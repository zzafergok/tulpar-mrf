import {
  AppleAuthProvider,
  createUserWithEmailAndPassword,
  EmailAuthProvider,
  getAuth,
  GoogleAuthProvider,
  linkWithCredential,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInAnonymously,
  signInWithCredential,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User,
} from '@react-native-firebase/auth';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { DeleteAccountInputSchema, DeleteAccountOutputSchema } from '@shared';
import * as AppleAuthentication from 'expo-apple-authentication';
import * as Crypto from 'expo-crypto';
import { Platform } from 'react-native';
import { createCallable } from '@/core/firebase/functions';
import { unregisterDevicePushToken } from '@/core/notifications/messaging';
import { logoutRevenueCat } from '@/core/purchases/revenuecat';
import { queryClient } from '@/core/query/query-client';
import { useAuthStore, type AuthSessionUser } from './auth.store';

export function mapFirebaseUser(user: User | null): AuthSessionUser | null {
  if (!user) return null;
  return {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName,
    photoURL: user.photoURL,
    isAnonymous: user.isAnonymous,
    emailVerified: user.emailVerified,
  };
}

const deleteAccountCallable = createCallable(
  'deleteAccount',
  DeleteAccountInputSchema,
  DeleteAccountOutputSchema,
);

async function getGoogleCredential() {
  await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
  const response = await GoogleSignin.signIn();
  const idToken = response.data?.idToken;
  if (!idToken) {
    throw new Error('Google Sign-In did not return an ID token.');
  }
  return GoogleAuthProvider.credential(idToken);
}

async function getAppleCredential() {
  if (Platform.OS !== 'ios') {
    throw new Error('Sign in with Apple is only supported on iOS.');
  }
  const rawNonce = Crypto.randomUUID();
  const hashedNonce = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, rawNonce);
  const credential = await AppleAuthentication.signInAsync({
    requestedScopes: [
      AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
      AppleAuthentication.AppleAuthenticationScope.EMAIL,
    ],
    nonce: hashedNonce,
  });

  if (!credential.identityToken) {
    throw new Error('Apple Sign-In did not return an identity token.');
  }

  return AppleAuthProvider.credential(credential.identityToken, rawNonce);
}

export const authService = {
  async signInWithEmail(email: string, password: string): Promise<void> {
    await signInWithEmailAndPassword(getAuth(), email.trim(), password);
  },

  async signUpWithEmail(params: {
    email: string;
    password: string;
    displayName: string;
  }): Promise<void> {
    const cred = await createUserWithEmailAndPassword(
      getAuth(),
      params.email.trim(),
      params.password,
    );
    await updateProfile(cred.user, { displayName: params.displayName.trim() });
    await sendEmailVerification(cred.user);
  },

  async sendPasswordReset(email: string): Promise<void> {
    await sendPasswordResetEmail(getAuth(), email.trim());
  },

  async signInAnonymously(): Promise<void> {
    await signInAnonymously(getAuth());
  },

  async signInWithGoogle(): Promise<void> {
    const authInstance = getAuth();
    const credential = await getGoogleCredential();
    const current = authInstance.currentUser;
    if (current?.isAnonymous) {
      await linkWithCredential(current, credential);
      return;
    }
    await signInWithCredential(authInstance, credential);
  },

  async signInWithApple(): Promise<void> {
    const authInstance = getAuth();
    const credential = await getAppleCredential();
    const current = authInstance.currentUser;
    if (current?.isAnonymous) {
      await linkWithCredential(current, credential);
      return;
    }
    await signInWithCredential(authInstance, credential);
  },

  async linkAnonymousWithEmail(email: string, password: string): Promise<void> {
    const current = getAuth().currentUser;
    if (!current) {
      throw new Error('No active user to link.');
    }
    const credential = EmailAuthProvider.credential(email.trim(), password);
    await linkWithCredential(current, credential);
  },

  async signOut(): Promise<void> {
    const authInstance = getAuth();
    const uid = authInstance.currentUser?.uid;
    if (uid) {
      await unregisterDevicePushToken(uid);
    }
    await logoutRevenueCat();
    await signOut(authInstance);
    queryClient.clear();
    useAuthStore.getState().setSession(null);
  },

  async deleteAccount(reason?: string): Promise<void> {
    await deleteAccountCallable({ reason });
    await logoutRevenueCat();
    queryClient.clear();
    useAuthStore.getState().setSession(null);
  },
};
