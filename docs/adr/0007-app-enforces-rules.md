# 0007. The app enforces every rule call

- Status: Accepted
- Date: 2026-12-13

## Context

At a real table, players police each other: someone notices a wrong suit, or a throw that one player could have beaten. Several 80 Points rules depend on hidden information that only the server sees, such as whether any opponent holds a card that beats part of a throw.

## Decision

The server enforces every rule rather than trusting players:

- Illegal plays are rejected with a short reason ("You must follow hearts").
- Throws are checked against all hidden hands. A failed throw is taken back, the failing part is played, and a warning is recorded automatically.
- Scoring, bottom multipliers (x2, x4, x8), must-play levels and dragging are computed, not entered by players.

Where the rules give players a choice, the app asks them. For example, the other team may forgive a warning that would lose the hand.

## Consequences

- No disputes about what was legal, and nobody has to remember every rule.
- The engine must be complete and correct, which raises the bar for testing (ADR 0013).
- "Calling" someone at the table is replaced by the app, while choices like forgiving a warning stay with the players.
