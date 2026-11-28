import { z } from 'zod';

export const AnalyticsEvents = {
  sign_in: z.object({ method: z.enum(['email', 'google', 'apple', 'anonymous']) }),
  sign_up: z.object({ method: z.literal('email') }),
  profile_updated: z.object({ locale: z.enum(['tr', 'en']) }),
  paywall_viewed: z.object({ source: z.string() }),
  purchase_started: z.object({ productId: z.string() }),
  purchase_completed: z.object({ productId: z.string() }),
} as const;

export type AnalyticsEventName = keyof typeof AnalyticsEvents;
export type AnalyticsEventParams<E extends AnalyticsEventName> = z.infer<
  (typeof AnalyticsEvents)[E]
>;
