# ADR 0001: Monorepo and Feature-Based Architecture

- **Status:** Accepted
- **Date:** 2026-11-28

## Context

Mobile apps backed by Firebase share data contracts, collection paths, and validation schemas across the React Native client, Cloud Functions v2, and Security Rules tests. Duplicating Zod schemas leads to schema drift.

## Decision

- Use a `pnpm` workspaces monorepo containing:
  - `apps/mobile` (`@tulpar-mrf/mobile`)
  - `firebase/functions` (`@tulpar-mrf/functions`)
  - `firebase/rules-tests` (`@tulpar-mrf/rules-tests`)
  - `packages/shared` (`@tulpar-mrf/shared`)
- Organize `apps/mobile/src/features/<feature>` into `api/`, `hooks/`, `screens/`, `components/`, `schemas.ts`, and `index.ts`.
- Keep `apps/mobile/app/` as thin Expo Router re-export files only.
- Enforce import boundaries with ESLint (`no-restricted-imports`): features communicate only via `index.ts`, and Firestore SDK calls are isolated inside `features/*/api/*.repository.ts` and `core/firebase/`.

## Consequences

- Single source of truth for Zod validation across app and backend.
- Easy to enforce clean feature isolation in CI.
