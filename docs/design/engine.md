# Rules engine design

- Package: `packages/engine`
- Status: Draft for review
- Related: [SPEC.md](../SPEC.md), ADR [0004](../adr/0004-event-log-source-of-truth.md), [0005](../adr/0005-typescript-shared-rules-engine.md), [0007](../adr/0007-app-enforces-rules.md), [0011](../adr/0011-shuffle-randomness.md), [0013](../adr/0013-testing-strategy.md), [0014](../adr/0014-configurable-house-rules.md)

## Purpose

The engine is the single implementation of the 80 Points rules. It turns a player's action into events, turns events into state, and answers questions such as "what can this seat legally play?". It has no network, storage, timers, randomness source or UI. The game server uses it as the authority; the app uses it only to grey out illegal cards.

## Design principles

- **Pure and deterministic.** Same inputs, same outputs. Randomness enters only as a seed inside an event.
- **Command, then event.** `decide(state, action)` validates an action and returns events or a rule error. `apply(state, event)` folds an event into state and never fails. State is `events.reduce(apply, initialState(config))`.
- **Hidden information stays in state, out of views.** The full state knows every hand; `viewFor(state, seat)` produces what one seat may see.
- **Every rule is a small named function** that maps to a section of SPEC.md and has its own tests.

## Data model

### Cards

Two 54-card decks: 108 cards. Each physical card has a stable id, so the two identical copies stay distinct.

```ts
type Suit = 'S' | 'H' | 'D' | 'C';
type Rank = 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14; // 11 J, 12 Q, 13 K, 14 A
type Card =
  | { id: CardId; kind: 'normal'; suit: Suit; rank: Rank; copy: 0 | 1 }
  | { id: CardId; kind: 'joker'; size: 'small' | 'big'; copy: 0 | 1 };
type CardId = string; // e.g. "S10-0", "HA-1", "SJ-0" (jack of spades), "BJK-0" (big joker)
```

Points: rank 5 is 5 points, ranks 10 and 13 (K) are 10 points. A full deck pair holds 200 points.

### Seats and teams

Seats 0 to 3 in counter-clockwise order. Teams are `{0, 2}` and `{1, 3}`. `next(seat) = (seat + 1) % 4` is the next player counter-clockwise.

### Hand context

Ordering depends on the hand being played:

```ts
type HandContext = { level: Rank; kingSuit: Suit | null };
```

`kingSuit` is null only during the draw, before any declaration.

### Effective suit and strength

Two functions drive almost every rule:

- `effSuit(card, ctx)` returns `'KING'` for jokers, all level cards and all King-suit cards. Otherwise it returns the card's printed suit. (Jokers are "not King cards" in the spec's wording, but they follow and win with the King family, so the engine treats them as one effective suit.)
- `strength(card, ctx)` returns a number. Higher wins. Only cards of the same effective suit are compared.

| Card | Strength |
| --- | --- |
| Big joker | 100 |
| Small joker | 99 |
| King level card (level rank in King suit) | 98 |
| Other-suit level cards | 97 (all equal) |
| A down to 2 of a suit, level rank removed | 14 down to 2 |

### Combinations

```ts
type Combo =
  | { type: 'single'; cards: [CardId] }
  | { type: 'pair'; cards: [CardId, CardId] }           // identical rank and suit (or identical joker)
  | { type: 'tractor'; pairs: CardId[][] }              // 2+ pairs, consecutive, same suit
  | { type: 'throw'; parts: Combo[] };                  // several top parts of one effective suit
```

**Pairs** are two cards with the same `kind`, `suit` and `rank` (or two jokers of the same size). The two "other-suit level" cards of different suits are not a pair.

**Consecutive pairs (tractors).** Pairs connect only within one printed suit, using that suit's order with the level rank removed. Per the spec:

- 4-4 and 6-6 connect when playing 5 (the gap left by the level rank closes).
- Pairs run only from lower to higher, with no wrap: K-K-A-A counts; A-A-2-2 and A-A-2-2-3-3 do not, because 2 is the lowest rank.
- Level-card pairs never join consecutive pairs, not even the King level pair with the King suit's A-A.
- Jokers never form tractors.
- Other-suit level pairs connect neither with the King suit's A-A nor with the King level pair.

`classify(cards, ctx)` returns the single best combination for a set of cards of one effective suit, or a `throw` with its parts. Throw decomposition takes the longest tractors first, then pairs, then singles.

## Hand lifecycle

```
DRAWING --(all 100 drawn)--> BOTTOM --(bury)--> PLAYING --(25 tricks)--> SCORED
   |                            |
   +--(rebel)--> REDEAL <-------+   (poor man's rule, any time before bury)
```

### Phase DRAWING

- `HandStarted { seed, level, firstDrawSeat, hostSeat | null }` starts a hand. The deck order comes from `shuffle(seed)` (Fisher-Yates with a seeded generator, ADR 0011). Cards 0 to 99 are drawn; cards 100 to 107 are the bottom. In the first hand, `firstDrawSeat` is picked at random from the same seed, like a dice roll at the table. In later hands the host draws first.
- `CardDrawn { seat, cardId }` is emitted by the server's timer, one at a time, seat order counter-clockwise from `firstDrawSeat`.
- First hand only: the first seat to declare becomes host (`HostAssigned`), and an overturn does not change that. If nobody declares, the first seat to draw a 2 hosts when the draw ends.
- Declarations, allowed any time during the draw:
  - `Declare { seat, cardIds }` with one level card: legal if no declaration exists and the seat has not declared before.
  - With two identical level cards: legal if the current declaration is a single, and is not the seat's own. It overturns.
  - A pair declaration is final.
  - `Strengthen { seat, cardId }`: the original single declarer adds an identical card in response to an overturn attempt. An overturn attempt pauses the draw and asks the original declarer to strengthen or pass (`StrengthenPassed`). If they strengthen, the overturn is rejected and the call becomes a locked pair. If they pass, the overturn stands. At a real table this window lasts until the next card is drawn; in the app the draw waits for the answer.
  - Jokers can never declare.
- **Final call:** after the last card is drawn, every seat is asked once whether it wants to declare or overturn. Each seat gets exactly one turn: passing, declaring or overturning uses it, and earlier passes stand. The hand moves on when all four seats have used their turn or a declaration has locked the suit (the original declarer may still answer an overturn with Strengthen).
- At the end of the draw (after the final call) with no declaration: `BottomRevealed`. The first level card in bottom order sets the King suit; with none, the highest-strength card's suit (first shown on a tie). Jokers in the bottom are skipped for this.

### Phase BOTTOM

- The host receives the 8 bottom cards (33 in hand).
- Any seat may `Rebel` while its 25 cards hold fewer than 20 points, until `Bury`. This emits `RedealCalled`, then a new `HandStarted` in REDEAL mode: the first seat to announce a card of its own team's level becomes host, the hand is played at that team's level, the announced card's suit is the King suit, and a pair may still overturn the suit but not the host.
- `Bury { seat: host, cardIds: 8 }`: any 8 cards. The bottom is kept, hidden, for scoring.

### Phase PLAYING

25 tricks. The host leads the first trick; each trick's winner leads the next.

**Lead validation** (`validateLead`):

1. All cards share one effective suit.
2. If `classify` gives a single, pair or tractor: legal.
3. Otherwise it is a throw. For each part, check every other seat's hand for a same-suit combination of the same shape and higher strength. The engine can do this because the server's state holds every hand.
4. If any part can be beaten, the throw fails: emit `ThrowFailed { seat, attempted, forced }`. The leader plays `forced` instead, and a `WarningIssued` follows. `forced` is chosen among the failing parts: the smallest shape first (a single before a pair, a pair before a tractor), then the lowest strength within that shape (of two failing pairs, the lower pair).

**Follow validation** (`validateFollow`): given the lead of n cards in effective suit S, and the follower's cards of suit S (call them H):

1. If `|H| >= n`: all n cards must come from H.
2. If `|H| < n`: all of H must be played, plus any other cards.
3. Shape: for each pair in the lead, the follower must play a pair of S while they still have one. For a tractor lead, a follower holding a tractor of suit S must play it (up to the lead's length); otherwise they must play as many pairs of S as they have, up to the lead's pair count.
4. A seat out of S chooses freely: King cards (including jokers) to try to win, or any cards.

**Trick winner** (`trickWinner`): start with the leader. Each later play replaces the current winner only if it is the same shape (single, pair, tractor of the same length, or a throw with the same part structure) and either:

- it is the lead's effective suit and its top part has higher strength, or
- the lead is a plain suit, the play is entirely King family, and it beats any earlier King-family winner by top-part strength.

Equal strength never replaces: the earlier play wins.

### Phase SCORED

`HandScored` is computed when the 25th trick ends:

1. `trickPoints` = points in tricks won by the opponents.
2. If the opponents won the last trick: `bottomPoints = pointsIn(bottom) x multiplier`. The multiplier depends on the last trick's winning combination: single x2, pair x4, tractor (two or more pairs) x8, the cap. For a throw, use its largest part.
3. `total = trickPoints + bottomPoints`.
4. Look up the level change:

| Opponents' total | Next host | Change |
| --- | --- | --- |
| 0 | host team | host +3 |
| 5 to 35 | host team | host +2 |
| 40 to 75 | host team | host +1 |
| 80 to 115 | opponents | 0 |
| 120 to 155 | opponents | opponents +1 |
| 160+ | opponents | opponents +2 |

5. **Must-play cap:** walk the climb one level at a time; stop on the first must-play level (5, 10, J, K, A by default) that this team has not yet played.
6. **Dragging:** if the host team was playing J (or A) for the first time, the opponents won the hand, and the last trick was won with a combination containing the King-suit J (or A), the host team drops to 2 (or to J).
7. **Warning losses:** a team that exceeds the warning limit loses the hand unless the other team sends `Forgive`. If the host team loses this way, score as 80 (opponents host, no change). If the opponents lose this way, host +1.
8. **Next host:** the winning team's player next counter-clockwise from the previous host. If the host team keeps hosting, the host's partner hosts next.
9. **Game won:** a team wins by winning a hand while hosting at A, or by a jump past A after that team has already played A.

## Public API (sketch)

```ts
initialGame(config: RulesConfig, seats: SeatInfo[]): GameState
decide(state: GameState, action: Action): Result<Event[], RuleError>
apply(state: GameState, event: Event): GameState
replay(config: RulesConfig, events: Event[]): GameState
viewFor(state: GameState, seat: Seat): SeatView
legalPlays(state: GameState, seat: Seat): CardId[][]   // used for hints and bots
shuffle(seed: Uint8Array): CardId[]

type RulesConfig = {
  warningLimit: 0 | 1 | 2;
  mustPlayLevels: Rank[];        // default [5, 10, 11, 13, 14]
  dragging: boolean;             // default true
  bottomMultiplierCap: 2 | 4 | 8; // default 8
  poorManThreshold: number;      // default 20
};
```

`RuleError` carries a code and a short human message ("You must follow hearts"), which the app shows as is.

## Events (initial list)

`GameCreated`, `SeatTaken`, `HandStarted`, `CardDrawn`, `Declared`, `Overturned`, `Strengthened`, `StrengthenPassed`, `FinalCallPassed`, `BottomRevealed`, `HostAssigned`, `BottomTaken`, `RedealCalled`, `Buried`, `CardsPlayed`, `ThrowFailed`, `WarningIssued`, `WarningForgiven`, `TrickWon`, `HandScored`, `GameWon`.

Each event carries `v` (engine event version). The engine refuses to replay a log with an unknown major version.

## Testing

Per ADR 0013:

- **Rule tests:** one `describe` per SPEC.md section, written as event sequences plus an expected state or error.
- **Property tests (fast-check):** over random seeds, every hand deals 25 x 4 + 8 = 108 cards with none lost or duplicated, the points total 200, `legalPlays` is never empty for the seat to play, and every trick has exactly one winner.
- **Simulated games:** four random-legal bots play 10,000 full games with no thrown errors or stuck phases.
- **Golden replays:** a few hand-written logs from real games, checked into `test/fixtures`.

## Open questions

None at the moment.
