# 0013. Testing strategy for the rules engine

- Status: Accepted (2026-12-14, as recommended below)
- Date: 2026-12-13

## Context

The app enforces every rule (ADR 0007), and the rules have many interacting cases: King card ordering, consecutive pairs across a removed level rank, throws checked against hidden hands, bottom multipliers, must-play levels, dragging, and redeals. A bug here is a wrong game result.

## Options

1. Example-based unit tests only.
2. **Example tests plus property-based and simulated-game tests.**
3. Mostly end-to-end UI tests.

## Recommendation

Option 2:

- **Rule tests**: one or more tests per rule in SPEC.md, named after the rule, written as event sequences (ADR 0004).
- **Property tests** (for example with fast-check): over random seeds, every hand deals 25 cards to each player plus 8 to the bottom, every card is accounted for, the points in a hand total 200, the legal plays offered always include at least one play, and the trick winner is one of the four seats.
- **Simulated games**: four random-but-legal bots play thousands of full games with no errors or stuck states.
- A few end-to-end tests for the lobby, invite and one full hand across four browser sessions.

## Consequences

- Rule changes from the table are cheap: update the spec, add a failing test, fix.
- The engine must expose a "list legal plays" function, which the client also uses for hints.
