# 0006. No accounts in v1: names, device tokens, invite links

- Status: Accepted
- Date: 2026-12-13

## Context

Players are friends invited by link. Requiring sign-up before the first hand adds friction for no gain in v1: there is no matchmaking, ranking or history across tables yet.

## Decision

- Creating a table gives a short table code and an invite link (for example `/t/K7QX`), shared through the phone's native share sheet, which covers text messages, email and contacts.
- Opening the link asks for a display name and seats the player.
- The server issues a random device token stored on the phone. The token, not the name, identifies the seat, so a dropped player rejoins the same seat from the same phone.

## Consequences

- Joining takes a name and nothing else.
- Switching phones mid-game loses the seat unless the table creator reassigns it (a small admin action to build).
- Game history across tables and friend lists need accounts later; that will be a new ADR.
- Invite links are bearer secrets: anyone with the link can take an empty seat. Acceptable for friends; table codes should be hard to guess.
