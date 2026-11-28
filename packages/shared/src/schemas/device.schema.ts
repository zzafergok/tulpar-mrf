import { z } from 'zod';
import { FirestoreTimestampLikeSchema } from './user.schema.js';

export const DevicePlatformSchema = z.enum(['ios', 'android', 'web']);
export type DevicePlatform = z.infer<typeof DevicePlatformSchema>;

export const PushDeviceSchema = z.object({
  token: z.string().min(10),
  platform: DevicePlatformSchema,
  appVersion: z.string().min(1),
  updatedAt: FirestoreTimestampLikeSchema,
});

export type PushDevice = z.infer<typeof PushDeviceSchema>;

export const RegisterDeviceInputSchema = z.object({
  token: z.string().min(10),
  platform: DevicePlatformSchema,
  appVersion: z.string().min(1),
});

export type RegisterDeviceInput = z.infer<typeof RegisterDeviceInputSchema>;
