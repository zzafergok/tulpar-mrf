import { HttpsError } from 'firebase-functions/v2/https';
import type { z, ZodTypeAny } from 'zod';

export function validateInput<S extends ZodTypeAny>(schema: S, data: unknown): z.infer<S> {
  const parsed = schema.safeParse(data);
  if (!parsed.success) {
    throw new HttpsError('invalid-argument', 'Validation failed', {
      issues: parsed.error.issues,
    });
  }
  return parsed.data;
}
