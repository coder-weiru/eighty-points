# 0003. Cloudflare Durable Objects, one room per table

- Status: Accepted
- Date: 2026-12-13

## Context

The server from ADR 0002 must push updates to four phones live. 80 Points adds three needs beyond plain turn taking:

- **Secret hands**, so each phone gets its own view.
- **A paced live draw**, one card about every 300 ms, so players can declare the King suit mid-draw.
- **Races**, such as who declared first, and strengthening at the same moment as an overturn.

Two options were compared in the spec ("Realtime backend: room service vs Firebase"):

- A room service: Cloudflare Workers with one Durable Object per table, holding WebSocket connections.
- Firebase: Cloud Functions running the rules, with Firestore documents per player and snapshot listeners.

## Decision

Use Cloudflare Durable Objects. Each table is one Durable Object that runs the rules engine, stores state in its built-in SQLite storage, holds the four WebSocket connections using the Hibernation API, and runs the draw timer.

## Consequences

- A single object processes one action at a time, so "who declared first" is well defined without transactions.
- Per-seat views are natural: the object sends each socket its own message.
- The free plan (100,000 requests a day, 5 GB storage, as of December 2026) covers games among friends. With hibernation, 20 incoming messages bill as 1 request, and idle tables cost nothing. Paid usage starts at $5 a month.
- We write reconnect handling ourselves, which Firebase would have given us.
- We are tied to Cloudflare's runtime. The rules engine stays plain TypeScript (ADR 0005), so moving it to another host is limited to the thin room layer.
