# Firestore & Storage Data Model

## Collections

### `users/{uid}`

| Field                 | Type             | Access                                 | Notes                   |
| --------------------- | ---------------- | -------------------------------------- | ----------------------- |
| `uid`                 | `string`         | Read: owner/admin, Write: server       | Must equal Auth UID     |
| `email`               | `string \| null` | Read: owner/admin, Write: server       | Synced on user creation |
| `displayName`         | `string` (2..50) | Read: owner/admin, Write: owner        | Editable by owner       |
| `photoURL`            | `string \| null` | Read: owner/admin, Write: owner        | Max 1024 chars          |
| `locale`              | `'tr' \| 'en'`   | Read: owner/admin, Write: owner        | Default `'tr'`          |
| `onboardingCompleted` | `boolean`        | Read: owner/admin, Write: owner        | Tracked per user        |
| `createdAt`           | `number`         | Read: owner/admin, Write: server       | Unix ms                 |
| `updatedAt`           | `number`         | Read: owner/admin, Write: owner/server | Unix ms                 |

### `users/{uid}/devices/{token}`

| Field        | Type                          | Access    | Notes                                |
| ------------ | ----------------------------- | --------- | ------------------------------------ |
| `token`      | `string`                      | Owner R/W | FCM device token, deleted on signOut |
| `platform`   | `'ios' \| 'android' \| 'web'` | Owner R/W | Device OS                            |
| `appVersion` | `string`                      | Owner R/W | Native app version                   |
| `updatedAt`  | `number`                      | Owner R/W | Last token sync timestamp            |

### `users/{uid}/private/entitlements`

| Field         | Type              | Access                                    | Notes                          |
| ------------- | ----------------- | ----------------------------------------- | ------------------------------ |
| `isActive`    | `boolean`         | Read: owner/admin, Write: **server only** | Written by `revenueCatWebhook` |
| `plan`        | `'free' \| 'pro'` | Read: owner/admin, Write: **server only** | Active entitlement tier        |
| `productId`   | `string \| null`  | Read: owner/admin, Write: **server only** | Store SKU                      |
| `store`       | `string \| null`  | Read: owner/admin, Write: **server only** | `APP_STORE` / `PLAY_STORE`     |
| `expiresAtMs` | `number \| null`  | Read: owner/admin, Write: **server only** | Expiration epoch               |
| `lastEventId` | `string \| null`  | Read: owner/admin, Write: **server only** | Idempotency marker             |

### `webhookEvents/{eventId}`

- Server-only collection (`allow read, write: if false`). Used by `revenueCatWebhook` transactions for idempotency and purged after 30 days by `cleanupExpiredWebhookEvents`.

## Storage Paths

### `users/{uid}/avatar/{fileName}`

- Read: signed-in users (`request.auth != null`)
- Write/Delete: owner only (`request.auth.uid == uid`), `image/*`, `< 5MB`.
