import { z } from 'zod';
import { FirestoreTimestampLikeSchema } from './user.schema.js';

export const EntitlementPlanSchema = z.enum(['free', 'pro']);
export type EntitlementPlan = z.infer<typeof EntitlementPlanSchema>;

export const EntitlementSchema = z.object({
  isActive: z.boolean().default(false),
  plan: EntitlementPlanSchema.default('free'),
  productId: z.string().nullable().default(null),
  store: z.enum(['APP_STORE', 'PLAY_STORE', 'STRIPE', 'PROMOTIONAL']).nullable().default(null),
  expiresAtMs: z.number().int().nonnegative().nullable().default(null),
  lastEventId: z.string().nullable().default(null),
  updatedAt: FirestoreTimestampLikeSchema,
});

export type Entitlement = z.infer<typeof EntitlementSchema>;

export const RevenueCatWebhookPayloadSchema = z.object({
  api_version: z.string().optional(),
  event: z.object({
    id: z.string().min(1),
    type: z.string().min(1),
    app_user_id: z.string().min(1),
    product_id: z.string().optional().nullable(),
    store: z.enum(['APP_STORE', 'PLAY_STORE', 'STRIPE', 'PROMOTIONAL']).optional().nullable(),
    expiration_at_ms: z.number().int().nonnegative().optional().nullable(),
    entitlement_ids: z.array(z.string()).optional().nullable(),
  }),
});

export type RevenueCatWebhookPayload = z.infer<typeof RevenueCatWebhookPayloadSchema>;
