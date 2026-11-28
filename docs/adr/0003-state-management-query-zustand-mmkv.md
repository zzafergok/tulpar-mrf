# ADR 0003: State Management (TanStack Query + Zustand + MMKV)

- **Status:** Accepted
- **Date:** 2026-11-28

## Context

Mixing server entities (Firestore documents, Remote Config values, offerings) with ephemeral UI/session flags inside global client stores creates stale cache inconsistencies and manual synchronization bugs.

## Decision

- Keep server state exclusively in **TanStack Query** (`useFirestoreQuery` attaches Firestore `onSnapshot` listeners and cleans up on unmount; `queryPersister` persists cache to MMKV).
- Restrict **Zustand** (`auth.store.ts`, `Toast.tsx`) to client/session/UI state only.
- Use **react-native-mmkv** for fast synchronous non-sensitive persistence (theme preference, locale, onboarding completion, consent, Query cache), and **expo-secure-store** for secrets/sensitive tokens.
