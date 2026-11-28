import { z } from 'zod';

export const UserRoleSchema = z.enum(['user', 'admin']);
export type UserRole = z.infer<typeof UserRoleSchema>;

export const LocaleSchema = z.enum(['tr', 'en']);
export type AppLocale = z.infer<typeof LocaleSchema>;

export const FirestoreTimestampLikeSchema = z.union([
  z.string(),
  z.number(),
  z.date(),
  z.object({
    seconds: z.number(),
    nanoseconds: z.number(),
  }),
]);

export const UserProfileSchema = z.object({
  uid: z.string().min(1),
  email: z.string().email().nullable(),
  displayName: z.string().min(1).max(50),
  photoURL: z.string().url().nullable().default(null),
  locale: LocaleSchema.default('tr'),
  onboardingCompleted: z.boolean().default(false),
  createdAt: FirestoreTimestampLikeSchema,
  updatedAt: FirestoreTimestampLikeSchema,
});

export type UserProfile = z.infer<typeof UserProfileSchema>;

export const UpdateProfileInputSchema = z.object({
  displayName: z.string().trim().min(2).max(50),
  photoURL: z.string().url().nullable().optional(),
  locale: LocaleSchema.optional(),
});

export type UpdateProfileInput = z.infer<typeof UpdateProfileInputSchema>;
