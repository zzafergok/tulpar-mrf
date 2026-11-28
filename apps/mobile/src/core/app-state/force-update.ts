import * as Application from 'expo-application';
import { getMinSupportedVersion } from '@/core/remote-config/feature-flags';

export function compareSemver(current: string, minimum: string): number {
  const a = current.split('.').map((n) => Number.parseInt(n, 10) || 0);
  const b = minimum.split('.').map((n) => Number.parseInt(n, 10) || 0);

  for (let i = 0; i < 3; i += 1) {
    const diff = (a[i] ?? 0) - (b[i] ?? 0);
    if (diff !== 0) return diff > 0 ? 1 : -1;
  }
  return 0;
}

export function isForceUpdateRequired(): boolean {
  const currentVersion = Application.nativeApplicationVersion ?? '1.0.0';
  const minVersion = getMinSupportedVersion();
  return compareSemver(currentVersion, minVersion) < 0;
}
