import { HttpsError } from 'firebase-functions/v2/https';

export function toHttpsError(
  error: unknown,
  fallbackMessage = 'Internal server error',
): HttpsError {
  if (error instanceof HttpsError) {
    return error;
  }

  if (error instanceof Error) {
    return new HttpsError('internal', error.message || fallbackMessage);
  }

  return new HttpsError('internal', fallbackMessage);
}
