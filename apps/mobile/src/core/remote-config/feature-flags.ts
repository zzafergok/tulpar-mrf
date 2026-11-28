import { fetchAndActivate, getRemoteConfig, getValue } from '@react-native-firebase/remote-config';
import { useEffect, useState } from 'react';
import { logger } from '@/core/logger/logger';
import { REMOTE_CONFIG_DEFAULTS, type FeatureFlagKey } from './defaults';

let initialized = false;

export async function initializeRemoteConfig(): Promise<void> {
  if (initialized) return;
  initialized = true;

  try {
    const rc = getRemoteConfig();
    rc.defaultConfig = { ...REMOTE_CONFIG_DEFAULTS };
    await fetchAndActivate(rc);
  } catch (error) {
    logger.warn('Remote config fetch skipped', { error: String(error) });
  }
}

export function getMinSupportedVersion(): string {
  return getValue(getRemoteConfig(), 'min_supported_version').asString() || '1.0.0';
}

export function useFeatureFlag(flag: FeatureFlagKey): boolean {
  const [enabled, setEnabled] = useState<boolean>(() =>
    Boolean(getValue(getRemoteConfig(), flag).asBoolean() ?? REMOTE_CONFIG_DEFAULTS[flag]),
  );

  useEffect(() => {
    void initializeRemoteConfig().then(() => {
      setEnabled(getValue(getRemoteConfig(), flag).asBoolean());
    });
  }, [flag]);

  return enabled;
}
