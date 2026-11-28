import { describe, expect, it } from 'vitest';
import {
  COLLECTIONS,
  SetRoleInputSchema,
  UpdateProfileInputSchema,
  UserProfileSchema,
  userDeviceDocPath,
  userPrivateEntitlementsPath,
} from '../src/index.js';

describe('@tulpar-mrf/shared schemas & collections', () => {
  it('builds canonical Firestore document paths', () => {
    expect(COLLECTIONS.USERS).toBe('users');
    expect(userDeviceDocPath('u1', 'tok-1234567890')).toBe('users/u1/devices/tok-1234567890');
    expect(userPrivateEntitlementsPath('u1')).toBe('users/u1/private/entitlements');
  });

  it('validates user profile updates and rejects oversized names', () => {
    expect(
      UpdateProfileInputSchema.safeParse({ displayName: 'Zafer Gök', locale: 'tr' }).success,
    ).toBe(true);
    expect(UpdateProfileInputSchema.safeParse({ displayName: 'x'.repeat(51) }).success).toBe(false);
    expect(
      UserProfileSchema.safeParse({
        uid: 'user-1',
        email: 'user@tulpar.dev',
        displayName: 'Zafer',
        photoURL: null,
        locale: 'tr',
        onboardingCompleted: true,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      }).success,
    ).toBe(true);
  });

  it('enforces strict role enum on SetRoleInputSchema', () => {
    expect(SetRoleInputSchema.safeParse({ uid: 'u1', role: 'admin' }).success).toBe(true);
    expect(SetRoleInputSchema.safeParse({ uid: 'u1', role: 'superadmin' }).success).toBe(false);
  });
});
