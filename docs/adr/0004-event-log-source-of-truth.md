# 0004. Event log as the source of truth

- Status: Accepted
- Date: 2026-12-13

## Context

Players drop and rejoin on phones. Rules disputes ("I declared first!") need an answer. A rules engine with many special cases (throws, warnings, dragging, pair doubling) needs easy debugging.

## Decision

Each table keeps an append-only log of events: card drawn, King suit declared, overturned or strengthened, bottom picked up, cards buried, cards played, throw failed, warning forgiven, redeal called. The current state is a pure function of the log, computed by the rules engine. Snapshots may be cached for speed, but the log wins.

## Consequences

- Reconnecting is "send me the view at the latest event".
- Any game can be replayed step by step, which settles disputes and reproduces bugs.
- Rules engine tests can be written as event sequences with an expected final state.
- The log must be versioned; an engine change cannot silently reinterpret old logs (see ADR 0010).
