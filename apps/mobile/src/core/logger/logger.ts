import { getCrashlytics, log, recordError } from '@react-native-firebase/crashlytics';
import { isDev } from '@/config/env';

type LogContext = Record<string, unknown>;

export const logger = {
  info(message: string, context?: LogContext): void {
    if (isDev) {
      console.warn(`[INFO] ${message}`, context ?? '');
      return;
    }
    log(getCrashlytics(), `[INFO] ${message}`);
  },

  warn(message: string, context?: LogContext): void {
    console.warn(`[WARN] ${message}`, context ?? '');
    if (!isDev) {
      log(getCrashlytics(), `[WARN] ${message}`);
    }
  },

  error(error: unknown, context?: LogContext): void {
    const err = error instanceof Error ? error : new Error(String(error));
    console.error('[ERROR]', err, context ?? '');
    if (!isDev) {
      const crash = getCrashlytics();
      if (context) {
        log(crash, JSON.stringify(context));
      }
      recordError(crash, err);
    }
  },
};
