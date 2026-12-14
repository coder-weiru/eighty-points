# 0011. Secure shuffle with a stored seed

- Status: Accepted (2026-12-14, as recommended below)
- Date: 2026-12-13

## Context

Players must trust that the deal is fair, and disputes or bugs need replays (ADR 0004). The engine must stay deterministic (ADR 0005).

## Options

1. **Generate a random seed per hand with the platform's secure random source** (`crypto.getRandomValues`), shuffle with Fisher-Yates driven by a seeded generator, and store the seed in the event log.
2. Shuffle with `Math.random()` and store the resulting deck order.
3. Commit-reveal: publish a hash of the seed before the deal and reveal the seed after the hand, so players can verify that the server did not change the deck.

## Recommendation

Option 1 now, with option 3 as an easy later addition. The stored seed makes every hand replayable. `Math.random()` is not suitable for a shuffle players should trust.

## Consequences

- The engine takes a seed (or a random function) as input and never creates randomness itself.
- Seeds are secret until the hand ends; they must never be sent to phones mid-hand.
- Adding commit-reveal later needs only a hash in the first message and the seed in the hand result.
