import { getApp } from '@react-native-firebase/app';
import { getFunctions, httpsCallable } from '@react-native-firebase/functions';
import type { z, ZodTypeAny } from 'zod';
import { env } from '@/config/env';

export function createCallable<I extends ZodTypeAny, O extends ZodTypeAny>(
  name: string,
  inputSchema: I,
  outputSchema: O,
) {
  return async (rawInput: z.input<I>): Promise<z.infer<O>> => {
    const input = inputSchema.parse(rawInput);
    const fn = httpsCallable(getFunctions(getApp(), env.firebaseRegion), name);
    const response = await fn(input);
    return outputSchema.parse(response.data);
  };
}
