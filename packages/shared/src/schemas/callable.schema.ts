import { z } from 'zod';
import { UserRoleSchema } from './user.schema.js';

export const DeleteAccountInputSchema = z.object({
  reason: z.string().trim().max(250).optional(),
});
export type DeleteAccountInput = z.infer<typeof DeleteAccountInputSchema>;

export const DeleteAccountOutputSchema = z.object({
  ok: z.literal(true),
});
export type DeleteAccountOutput = z.infer<typeof DeleteAccountOutputSchema>;

export const SetRoleInputSchema = z.object({
  uid: z.string().min(1),
  role: UserRoleSchema,
});
export type SetRoleInput = z.infer<typeof SetRoleInputSchema>;

export const SetRoleOutputSchema = z.object({
  ok: z.literal(true),
  uid: z.string().min(1),
  role: UserRoleSchema,
});
export type SetRoleOutput = z.infer<typeof SetRoleOutputSchema>;

export const SendPushInputSchema = z.object({
  uid: z.string().min(1),
  title: z.string().trim().min(1).max(120),
  body: z.string().trim().min(1).max(500),
  data: z.record(z.string(), z.string()).optional(),
});
export type SendPushInput = z.infer<typeof SendPushInputSchema>;

export const SendPushOutputSchema = z.object({
  sentCount: z.number().int().nonnegative(),
  removedInvalidTokens: z.number().int().nonnegative(),
});
export type SendPushOutput = z.infer<typeof SendPushOutputSchema>;
