# Release & Hotfix Runbook

## 1. Store Build vs OTA Update

| Change Scope                                                                        | Release Mechanism          | Command                                    |
| ----------------------------------------------------------------------------------- | -------------------------- | ------------------------------------------ |
| Native dependencies, SDK upgrades, permissions, `app.config.ts`, icons              | **EAS Build** (new binary) | `pnpm build:staging` / `pnpm build:prod`   |
| TypeScript / JS / UI / translation / hook changes with identical native fingerprint | **EAS Update** (OTA)       | `pnpm update:staging` / `pnpm update:prod` |

Because `app.config.ts` sets `runtimeVersion: { policy: 'fingerprint' }`, incompatible OTA bundles are automatically prevented from loading on older native binaries.

## 2. Release Checklist

1. Ensure `pnpm lint && pnpm typecheck && pnpm test` pass cleanly.
2. Ensure `pnpm test:rules && pnpm test:functions` pass against emulators.
3. Deploy Security Rules & Cloud Functions **before** releasing the client:
   ```bash
   pnpm deploy:rules
   pnpm deploy:functions
   ```
4. Tag release (`git tag vX.Y.Z && git push origin vX.Y.Z`) to trigger `.github/workflows/eas-build.yml`.

## 3. Rollback

- **OTA Regression:** `eas update:republish --branch production` (or publish previous commit).
- **Rules Regression:** `git checkout <good-sha> -- firebase/firestore.rules firebase/storage.rules && pnpm deploy:rules`.
- **Force Minimum Binary:** Raise `min_supported_version` in Firebase Remote Config (`prod`) so outdated builds hit `/force-update`.
