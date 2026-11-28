export const queryKeys = {
  all: ['app'] as const,
  profile: (uid: string) => ['profile', uid] as const,
  entitlements: (uid: string) => ['entitlements', uid] as const,
  feature: (name: string) => [name] as const,
};
