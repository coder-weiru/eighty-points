# 0005. TypeScript with a pure, shared rules engine

- Status: Accepted
- Date: 2026-12-13

## Context

The same rules are needed in two places: on the server to decide what is legal, and on the phone to grey out illegal cards before the player taps Play. Two implementations would drift apart.

## Decision

Write everything in TypeScript. The rules engine is a separate package with no network, storage, timer or UI code: plain functions over plain data (deck, deal, declarations, legal plays, trick winner, scoring, level changes). The server imports it as the authority; the client imports it only for hints.

## Consequences

- One implementation, tested once, used everywhere.
- The engine can be tested fast and in isolation (ADR 0013).
- The engine can move to another backend if ADR 0003 is ever reversed.
- The engine must stay deterministic: randomness (the shuffle) is passed in, not created inside it (ADR 0011).
