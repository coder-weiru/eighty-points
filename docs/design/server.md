# Game server design

- App: `apps/server` (Cloudflare Worker + Durable Objects)
- Status: Draft for review
- Related: ADR [0002](../adr/0002-authoritative-game-server.md), [0003](../adr/0003-durable-objects-room-per-table.md), [0004](../adr/0004-event-log-source-of-truth.md), [0012](../adr/0012-timeouts-disconnects.md), [0015](../adr/0015-deployment-environments.md); [protocol](protocol.md), [engine](engine.md), [invites and identity](invites-identity.md)

## Purpose

Hosts tables. One Durable Object (`TableRoom`) per table runs the rules engine, owns the event log, holds the four WebSocket connections, runs the draw timer, and sends each seat its own view.

## Components

| Piece | Job |
| --- | --- |
| Worker (`src/index.ts`) | HTTP routes, creating tables, upgrading WebSockets, serving the web fallback build. Stateless. |
| `TableRoom` Durable Object | Everything about one table. Addressed by `idFromName(tableCode)`. |
| `packages/engine` | Rules, imported as a library. |
| `packages/protocol` | Message types and Zod validation. |

## HTTP routes

| Route | Does |
| --- | --- |
| `POST /api/tables` | Body `{ name, token }` (the phone's own device token). Picks a code, calls `TableRoom.init(code, name, token)`, returns `{ code, seat: 0 }`. |
| `GET /api/tables/:code` | Lobby preview: names in seats, whether it has room. 404 if the code is unknown. |
| `GET /api/tables/:code/ws` | WebSocket upgrade, forwarded to the room. |
| `GET /api/tables/:code/history` | Header `Authorization: Bearer <token>`. For a player seated at the table: seats plus the events of every finished hand, filtered by `historyEvent` (other seats' draws stay hidden, and the bottom shows only in the hand result, as it does at the table; trick points, level and King suit are shown). Events after the last scored hand are left out. 404 for anyone else. The app's History screen, replay and JSON export use it. |
| `GET /t/:code` | The invite landing page (see the invites design). |
| `GET /*` | The web fallback build (Expo web export) as static assets. |

## Room storage (SQLite in the Durable Object)

```sql
CREATE TABLE meta   (key TEXT PRIMARY KEY, value TEXT);          -- code, createdAt, config, creatorSeat, phase
CREATE TABLE seats  (seat INTEGER PRIMARY KEY, name TEXT, token_hash TEXT, joined_at INTEGER);
CREATE TABLE events (seq INTEGER PRIMARY KEY, at INTEGER, v INTEGER, type TEXT, body TEXT);
CREATE TABLE secrets(hand INTEGER PRIMARY KEY, seed BLOB);        -- never sent to phones mid-hand
```

- The in-memory `GameState` is rebuilt from `events` when the object starts (after eviction or hibernation), then kept in memory.
- Every write is `INSERT` of events plus a `meta` update in one transaction (`ctx.storage.transactionSync`).
- A finished or abandoned game stays readable for 1 year, then an alarm deletes the room's data. A table that never started is deleted 1 year after it was made. Games in progress are kept.
- The creator can delete a table sooner: `DELETE /api/tables/:code` with their token as a Bearer header, allowed once the game is over or abandoned, or after 24 hours with no move or join (`lastActiveAt`). `GET /api/tables/:code` with the token adds `canDelete`.

## Connection lifecycle

1. The phone opens the socket. The room accepts it with the Hibernation API (`ctx.acceptWebSocket(ws)`), so an idle table costs no duration.
2. The first message must be `hello { v, token }`. The room hashes the token (SHA-256), finds the seat, and stores `{ seat }` on the socket with `ws.serializeAttachment`. A new player sends `hello` with a `name` and gets the lowest empty seat.
3. The room sends `welcome` then a `view`.
4. On close or error, the seat is marked disconnected and the other seats get a new `view`.
5. A later socket with the same token replaces any older socket for that seat.

## Handling an action

```
webSocketMessage(ws, data)
  -> parse + validate with protocol (Zod)            -- BAD_MESSAGE on failure
  -> seat = ws.deserializeAttachment().seat
  -> events = engine.decide(state, { seat, ...action }) -- RULE error back to this socket only
  -> append events (one transaction)
  -> state = events.reduce(engine.apply, state)
  -> for each socket: send view(engine.viewFor(state, socket.seat), last public event)
```

A Durable Object handles one event at a time, so two declarations arriving together are ordered by arrival, and "who declared first" is well defined.

## Timers (alarms)

A Durable Object has one alarm at a time. The room keeps a small queue of due tasks and sets the alarm to the earliest:

| Task | Due | Does |
| --- | --- | --- |
| Draw next card | every 750 ms while drawing | Emits `CardDrawn` for the next seat. |
| Turn nudge | 30 s after a turn starts | Sends a nudge flag in the view (no auto-play). |
| Storage cleanup | 1 year after the game ends (or after creation, if it never started) | Deletes the room's data. |

**Pausing:** if any seat disconnects while drawing, the draw timer stops and resumes when all four are back (proposed ADR 0012). During play the table simply waits.

The object stays awake during the draw (alarms every 750 ms, about 75 seconds a hand) and hibernates while players think.

## Overturn, strengthen and the final call

At a real table, the original declarer can strengthen until the next card is drawn. The app makes this explicit instead of using a timer:

1. Seat B sends `declare` with a pair while seat A's single declaration stands.
2. The room pauses the draw and sends seat A `prompt { kind: 'strengthen', bySeat: B }`. Everyone else sees "Waiting for A".
3. A answers `strengthen` (with an identical level card) or `pass`. Strengthen: A's call becomes a locked pair and B's attempt is rejected. Pass: B's overturn stands.
4. The draw resumes.

After the last card is drawn, the room sends every seat `prompt { kind: 'finalCall' }`: "Anyone want to declare or overturn?" It moves on only when all four have passed, or the suit is locked by a pair.

A turn nudge (30 seconds) reminds a seat that hasn't answered a prompt; there is no automatic answer.

## Seat views and secrecy

`engine.viewFor` builds each view. The room never serializes `GameState` to a socket. The `secrets` table and the bottom stay server-side until `HandScored`. Logs never include tokens, seeds or hands.

## Limits and abuse

- One socket per seat; extra sockets for a seat replace the old one.
- At most 4 seats; a fifth `hello` with a name gets `TABLE_FULL`.
- Per-socket rate limit: 20 messages a second, then close with 4429.
- The Worker rate-limits `POST /api/tables` and unknown-code lookups by IP, to slow code guessing.

## Cost estimate

One hand is about 120 incoming messages per table. With hibernation, 20 incoming WebSocket messages bill as 1 request, so a hand costs about 6 requests plus 4 connections. Duration is mostly the 30-second draw. A busy evening of 20 hands is far below the free plan's 100,000 requests a day.

## Observability

- `console.log` structured lines (table code, seq, event type, latency), visible with `wrangler tail`.
- An admin-only replay endpoint in the preview environment that returns the event log for a code.

## Local development and tests

- `wrangler dev` runs the Worker and Durable Objects locally.
- Integration tests with Vitest and Cloudflare's Workers test pool: four fake clients play a scripted hand against a real `TableRoom`.

## Open questions

1. Should a seat be reassignable by the creator mid-game if a friend's phone dies for good?
