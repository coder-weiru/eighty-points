# Message protocol design

- Package: `packages/protocol`
- Status: Draft for review
- Related: ADR [0010](../adr/0010-message-protocol.md) (proposed), [engine design](engine.md), [server design](server.md)

## Purpose

Defines every message between the app and a table's room over WebSocket, as TypeScript types with runtime validation (Zod). Both `apps/server` and `apps/mobile` import this package, so a mismatch is a compile error.

## Transport

- One WebSocket per phone per table: `wss://<host>/api/tables/<code>/ws`.
- Messages are JSON text frames: `{ "t": "<type>", ... }`.
- The first message on a new socket must be `hello`. Anything else closes the socket with code 4401.
- The server sends `ping` replies automatically (Durable Objects auto-response), so heartbeats cost nothing.

## Versioning

`PROTOCOL_VERSION` is an integer in this package. `hello` carries the client's version. If the server's major version differs, it replies `error { code: 'UPGRADE_REQUIRED' }` and closes the socket. The app then shows "Please update" and fetches the latest EAS Update.

## Client to server

| Type | Fields | When |
| --- | --- | --- |
| `hello` | `v`, `token`, `name?` | First message. `name` only when claiming a new seat. |
| `sit` | `seat` | Lobby: move to an empty seat. |
| `swap` | `a`, `b` | Lobby, creator only: swap two seats. |
| `config` | `warningLimit?`, `world?`, `theme?` | Lobby, creator only. `world` and `theme` set the table's look, which every player sees (`TableView.look`). |
| `start` | | Lobby, creator only, all four seats filled. |
| `declare` | `cardIds` (1 or 2) | During the draw (or redeal announce). |
| `strengthen` | `cardId` | Original declarer, when asked after an overturn attempt. |
| `pass` | | Declines a strengthen prompt, or passes in the final call. |
| `claim` | | The other team takes a warning loss instead of forgiving it. |
| `nextHand` | | Any seat, after a hand is scored: deals the next hand. |
| `rebel` | | Before the bottom is buried. |
| `bury` | `cardIds` (8) | Host, bottom phase. |
| `play` | `cardIds` | On your turn. |
| `forgive` | | When the other team may forgive a warning loss. |
| `pause` / `resume` / `abandon` | | Creator only. |

Every client message may carry `rid` (a request id). The server echoes `rid` in the matching `error`, so the app can attach an error to the action that caused it.

## Server to client

| Type | Fields | Notes |
| --- | --- | --- |
| `welcome` | `seat`, `isCreator`, `v` | After a valid `hello`. |
| `view` | `seq`, `view: SeatView`, `last?: PublicEvent` | After every event. Full snapshot for this seat. |
| `error` | `code`, `message`, `rid?` | Rule or protocol error. `message` is shown to the player. |
| `prompt` | `kind: 'strengthen' \| 'finalCall'`, `bySeat?` | Asks this seat to act before the draw continues. |

## SeatView

The only shape the app renders. It never contains another seat's cards, the undealt stack, the bottom (except to the host during the bottom phase), or the seed.

```ts
type SeatView = {
  table: { code: string; phase: 'lobby' | 'drawing' | 'bottom' | 'playing' | 'scored' | 'paused' | 'over';
           creatorSeat: Seat; config: RulesConfig; look?: { world; theme } };
  seats: { seat: Seat; name: string | null; connected: boolean; cardCount: number }[];
  me: { seat: Seat; hand: CardId[]; legal?: CardId[][] };
  teams: { levels: [Rank, Rank]; playedMustPlay: [Rank[], Rank[]]; warnings: [number, number] };
  hand?: {
    level: Rank; hostSeat: Seat | null; kingSuit: Suit | null;
    declaration?: { seat: Seat; cardIds: CardId[]; locked: boolean };
    turn?: Seat;
    trick?: { leader: Seat; plays: { seat: Seat; cardIds: CardId[] }[] };
    lastTrick?: { winner: Seat; plays: { seat: Seat; cardIds: CardId[] }[] }; // only until the next lead
    opponentsPoints: number | null;  // null while the hand is played
    bottom?: CardId[];             // host only, bottom phase
    pending?: { kind: 'forgive'; team: 0 | 1 };
  };
  result?: HandResult;             // after HandScored, includes the bottom face up
};
```

Card faces in `trick`, `lastTrick` and the final `bottom` are public. Finished tricks are turned face down (SPEC: Playing tricks): `lastTrick` is sent only until the winner leads again. The non-host side's point cards are public: `pointPile` holds the seat of the first of them to win points and every point card they have won, and `opponentsPoints` is their running total. Card ids encode the face, so the app needs no lookup table.

## PublicEvent

`last` lets the app animate the change without diffing: for example `{ type: 'CardsPlayed', seat: 2, cardIds: [...] }` or `{ type: 'CardDrawn', seat: 1 }` (no card id for other seats).

## Size and rate

A view is about 2 to 4 KB. A full hand is roughly 100 draws, 100 plays and a handful of other events, so each phone receives about 200 views a hand, around 0.5 to 1 MB. That's acceptable on mobile data; diffs can replace snapshots later without changing the engine.

## Error codes

`BAD_MESSAGE`, `UNAUTHORIZED`, `UPGRADE_REQUIRED`, `TABLE_FULL`, `NOT_YOUR_TURN`, `RULE` (with the engine's message), `NOT_CREATOR`, `PAUSED`.

## Test tables

`POST /api/tables` takes `testMode: true` with `authorKey`, which must match the Worker secret `AUTHOR_KEY` (else 403). `POST /api/author { key }` answers 204 for the right key so the app can unlock the switch. At a test table every view carries `TableView.testMode` and `reveal` (all hands, bottom, buried), and the history carries `raw` (every engine event).

## Author: all tables

A `Directory` Durable Object (one instance, `all`) lists every table's code from creation until it is deleted or expires. With header `x-author-key`: `GET /api/author/tables` returns `{ tables: [preview + createdAt] }`; `DELETE /api/author/tables` (body `{ codes? }` for extra codes) deletes every listed table and the extra ones; `DELETE /api/tables/:code` deletes that table in any state.
