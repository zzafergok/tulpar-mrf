# ADR 0002: Security Rules & Cloud Functions as Backend

- **Status:** Accepted
- **Date:** 2026-11-28

## Context

In Firebase architectures, Firestore and Storage Security Rules plus Cloud Functions form the server boundary. Trusting client writes for user creation, roles, entitlements, or deletion exposes privilege escalation and data corruption risks.

## Decision

- Default-deny everything in `firestore.rules` and `storage.rules`.
- Store roles in Firebase Auth custom claims (`request.auth.token.role`), modifiable only via `setRole` callable by existing admins.
- Create `users/{uid}` and `users/{uid}/private/entitlements` server-side in `onUserCreated`; block client `create` and `delete`.
- Process RevenueCat subscription webhooks in `revenueCatWebhook` with bearer authorization and idempotent Firestore transactions.
- Enforce App Check (`enforceAppCheck`) on callable functions outside the local emulator.
- Use `firebase-functions/v1` auth triggers for `onUserCreated` / `onUserDeleted` so standard Firebase Auth projects work without requiring Identity Platform upgrade, while HTTP/callable/scheduled functions use `firebase-functions/v2` in `europe-west1`.
