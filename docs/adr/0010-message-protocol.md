# 0010. Typed message protocol with per-seat snapshots

- Status: Accepted (2026-12-14, as recommended below)
- Date: 2026-12-13

## Context

Phones and the room exchange messages over WebSocket. The server must never leak hidden cards (ADR 0002), phones reconnect often, and client and server may briefly run different versions after a deploy.

## Options

1. **Full per-seat snapshot after every event**: the server sends each seat its complete view.
2. Diffs or events filtered per seat, applied by the client.
3. A hybrid: snapshot on connect, then filtered events.

## Recommendation

Option 1 for v1. A seat's view is small (a few kilobytes), events are infrequent, and a full snapshot can never drift out of sync. Define all messages in `packages/protocol` as TypeScript types with runtime validation (for example Zod). Every message carries a protocol version; the server rejects an incompatible client with a "please refresh" message.

Client to server: `join`, `declare`, `strengthen`, `rebel`, `bury`, `play`, `forgive`. Server to client: `view` (snapshot with the latest event id), `error` (with a human-readable reason).

## Consequences

- The simplest client: it renders whatever view arrives.
- Animations come from comparing the previous and new views, or from the latest event included in the snapshot.
- Slightly more bandwidth than diffs; irrelevant at this scale.
- If views grow, option 3 can be adopted without changing the engine.
