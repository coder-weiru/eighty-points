# 0002. Authoritative game server holds all hidden state

- Status: Accepted
- Date: 2026-12-13

## Context

The game depends on secrets: each player's 25 cards, the undealt stack during the draw, and the 8 buried bottom cards. Players are remote from each other, often in different cities. If any phone held the full deck, that player (or anyone inspecting the app) could see every hand.

## Decision

A server is the only referee. It shuffles, deals, holds every hand and the bottom, validates each action with the rules engine, and sends each seat only what that seat may see: its own hand plus the public table state. Phones never receive another player's cards.

## Consequences

- Cheating by inspecting network traffic or app memory reveals nothing useful.
- Peer-to-peer play (WebRTC, one phone as host) is ruled out.
- The server must be online for every game; there is no offline multiplayer.
- Every rule is checked in one place, so phones cannot disagree about the state.
