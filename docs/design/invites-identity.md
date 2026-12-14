# Invites and identity design

- Spans: `apps/server` (codes, tokens, landing page), `apps/mobile` (share, deep links, token storage)
- Status: Draft for review
- Related: ADR [0006](../adr/0006-no-accounts-device-tokens.md), [0016](../adr/0016-expo-react-native-client.md); [server](server.md), [mobile](mobile.md)

## Purpose

Gets four friends from "want to play?" to seated at the same table, and lets each of them get back into the same seat after a dropped connection, with no accounts.

## Table codes

- 6 characters from a 31-character alphabet without look-alikes (`23456789ABCDEFGHJKMNPQRSTUVWXYZ`): about 887 million codes.
- Generated randomly by the Worker; if a room already exists for the code, it picks again.
- Shown in the lobby in two groups of three (`K7Q XRM`) so it's easy to read aloud.
- A code expires 30 days after its game ends (the room deletes itself).

## Invite link

`https://<domain>/t/K7QXRM`

The app's Invite button opens the phone's share sheet with a short message and the link. Text messages, email, WhatsApp and contacts all go through the share sheet; the app needs no contacts permission.

## What happens when a friend taps the link

### Phase 1 (Expo Go)

Expo Go can't claim normal web links, so the link opens a small landing page served by the Worker:

1. **Play in the browser now:** opens the web fallback at `/t/K7QXRM`, which asks for a name and seats them.
2. **Open in the app:** a button that opens Expo Go at the published update with the code in the URL.
3. **First time?** Three short steps: install Expo Go, create a free Expo account, accept the invite to the game's Expo organization (the table creator sends this once from the Expo website).

Step 3 is a one-time cost per friend, required since Expo Go's May 2026 change that only loads projects from your own organizations.

### Phase 2 (standalone app)

Universal links (iOS) and App Links (Android) let `https://<domain>/t/<code>` open the installed app directly. The landing page stays as the fallback with App Store and Google Play buttons.

## Device token (identity)

- On first launch, the app creates a 128-bit random token with `expo-crypto` and keeps it in `expo-secure-store` (web: `localStorage`).
- The token is sent only inside the first WebSocket message (`hello`), never in a URL, so it doesn't end up in logs.
- The room stores only `SHA-256(token)` per seat.
- The same token is used for every table, so one phone is one player.
- The display name is chosen per table and can differ from table to table.

## Seats and roles

| Action | Who |
| --- | --- |
| Take an empty seat | anyone with the link and a name |
| Move to another empty seat (lobby) | that player |
| Swap seats, set the warning limit, start | creator (seat that created the table) |
| Pause, resume, abandon | creator |
| Reassign a seat to a new phone | creator (open question in the server design) |

Rejoining: a phone that reconnects with the same token gets its own seat back, in any phase.

## Resume list

The app keeps a local list of `{ code, name, lastSeen }` for tables this phone has joined, shown on Home as "Resume". Nothing is stored on the server per phone.

## Threats and mitigations

| Risk | Mitigation |
| --- | --- |
| A stranger guesses a code and takes a seat | 887M codes, IP rate limits on lookups, and seats lock once a game starts (only a known token can enter). |
| A forwarded link lets a fifth person in | The table is full at four; the creator can see names in the lobby before starting. |
| Someone copies a token off a phone | Needs physical access to the unlocked phone; acceptable for a friends' game. |
| Token reuse across tables links a phone's games | Only the server sees hashes; there is no cross-table lookup feature. |

## Later, with accounts

Accounts (for game history and friend lists) would be a new ADR. The device token would then be linked to an account; nothing in this design blocks that.
