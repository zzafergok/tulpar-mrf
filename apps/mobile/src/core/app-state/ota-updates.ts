import * as Application from 'expo-application';
import * as Updates from 'expo-updates';
import { logger } from '@/core/logger/logger';

export interface UpdateDiagnostics {
  appVersion: string;
  buildVersion: string;
  channel: string;
  runtimeVersion: string;
  isEmbeddedLaunch: boolean;
  isOtaEnabled: boolean;
}

export function getUpdateDiagnostics(): UpdateDiagnostics {
  return {
    appVersion: Application.nativeApplicationVersion ?? '1.0.0',
    buildVersion: Application.nativeBuildVersion ?? '1',
    channel: Updates.channel ?? 'local',
    runtimeVersion: Updates.runtimeVersion ?? 'dev',
    isEmbeddedLaunch: Updates.isEmbeddedLaunch,
    isOtaEnabled: Updates.isEnabled,
  };
}

export async function checkAndApplyOtaUpdate(): Promise<boolean> {
  if (!Updates.isEnabled) {
    return false;
  }

  try {
    const result = await Updates.checkForUpdateAsync();
    if (!result.isAvailable) {
      return false;
    }

    await Updates.fetchUpdateAsync();
    await Updates.reloadAsync();
    return true;
  } catch (error) {
    logger.warn('OTA update check failed', { error: String(error) });
    return false;
  }
}
