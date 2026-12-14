# 0008. Monorepo with pnpm workspaces

- Status: Accepted (2026-12-14, as recommended below)
- Date: 2026-12-13

## Context

There are three pieces: the rules engine, the game server (Durable Object), and the phone client. The engine is shared by the other two (ADR 0005), and protocol types must match on both ends.

## Options

1. **One repo, pnpm workspaces**: `packages/engine`, `packages/protocol`, `apps/server`, `apps/mobile` (Expo, ADR 0016).
2. Separate repos per piece, sharing the engine as a published package.
3. One repo, one package, with folders.

## Recommendation

Option 1. Changes to the engine and both of its users land in one pull request, and the boundaries between pieces are still enforced by package imports. Use one TypeScript config base, one lint/format setup, and Vitest for tests.

## Consequences

- One `pnpm install` and one CI pipeline.
- The engine package cannot accidentally import server or UI code.
- Slightly more setup than a single package.
