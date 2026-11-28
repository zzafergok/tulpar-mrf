export const REMOTE_CONFIG_DEFAULTS = {
  min_supported_version: '1.0.0',
  new_paywall: false,
  maintenance_mode: false,
} as const;

export type FeatureFlagKey = 'new_paywall' | 'maintenance_mode';
