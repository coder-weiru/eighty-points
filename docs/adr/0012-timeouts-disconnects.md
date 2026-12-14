# 0012. Timeouts and disconnects

- Status: Accepted (2026-12-14, as recommended below)
- Date: 2026-12-13

## Context

Four remote players means someone will lose signal, switch apps, or walk away mid-hand. The draw is timed, so a missing player can also miss the chance to declare. The spec says v1 has a gentle nudge after 30 seconds and no auto-play.

## Options

1. **Wait forever, with nudges and visible status**: the table pauses on a missing player's turn.
2. Auto-play a legal card after a timeout.
3. Pause the draw while any player is disconnected.

## Recommendation

Option 1 plus option 3:

- Show each seat as connected, away (app in background) or disconnected.
- Pause the timed draw while any seat is disconnected, so nobody loses the chance to declare. Resume when all four are back.
- During trick play, the table simply waits on the current player, with a nudge after 30 seconds.
- The table creator can pause or abandon the game.

Revisit auto-play when computer players exist (Milestone 6).

## Consequences

- No one is penalized for a dropped signal.
- A player who leaves for good stalls the table until the creator abandons it, or reassigns the seat (ADR 0006).
