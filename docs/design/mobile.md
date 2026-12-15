# Expo app design

- App: `apps/mobile` (Expo, React Native, TypeScript)
- Status: Draft for review
- Related: ADR [0016](../adr/0016-expo-react-native-client.md), [protocol](protocol.md), [engine](engine.md), [invites and identity](invites-identity.md); Product design in [SPEC.md](../SPEC.md)

## Purpose

The phone app four friends play on. It renders the seat view sent by the server, lets the player act on it, and makes it feel good: smooth card gestures, haptics, sounds. It holds no authority; the server decides everything.

## Constraints from Expo Go (phase 1)

Friends play inside Expo Go at first (ADR 0016), so the app uses only modules bundled in Expo Go:

| Need | Library |
| --- | --- |
| Screens and links | `expo-router` |
| Animation | `react-native-reanimated` |
| Gestures | `react-native-gesture-handler` |
| Card art | `react-native-svg` |
| Haptics | `expo-haptics` |
| Sounds | `expo-audio` |
| Device token storage | `expo-secure-store` (web: `localStorage`) |
| Share sheet | React Native `Share` |

No custom native code and no push notifications in phase 1. Everything above also works in a standalone build later.

## Screens (expo-router)

| Route | Screen |
| --- | --- |
| `/` | Home: New table, Join with code, Resume (tables saved on this phone). |
| `/t/[code]` | The table. Asks for your name the first time, then shows the lobby, game or result depending on the view. (This also replaces a separate `/join/[code]` screen.) |
| `/rules` | Rules summary from SPEC.md. |

`/t/[code]` is one screen with sub-views, so a reconnect lands in the right place without navigation logic.

## State and connection

- **`useTableConnection(code)`** opens the WebSocket, sends `hello`, and reconnects with backoff (0.5, 1, 2, 5, 10 seconds). It also reconnects when the app returns to the foreground.
- **Store (Zustand):** `{ status, seat, view, lastEvent, pendingAction, error }`. Every `view` message replaces `view` wholesale (protocol: full snapshots).
- **Optimistic UI only for selection.** Tapping cards selects them locally. A play is sent and the cards stay in hand, dimmed, until the next `view` confirms. If an `error` comes back, they're restored and the message is shown.
- **Hints:** the view carries `me.legal`. As a backup, the app can call `engine.legalPlays` on its own copy of the visible state to grey out cards instantly.

## Table layout (portrait)

```
+---------------------------------+
|  Team levels   King suit  Score |   top bar
|            Seat across          |
|  Seat left   [ trick area ]  Seat right |
|   opponents' point cards pile   |
|  [ Declare ]  [ Play ]  status  |
|  ~~~~~~~~ your hand (fan) ~~~~~ |
+---------------------------------+
```

- **Your seat is always at the bottom.** Others are placed counter-clockwise relative to you.
- **Hand fan:** up to 25 cards (33 when burying), sorted by effective suit then strength, King family on the right. Cards overlap to fit the width; a long press magnifies.
- **Selection:** tap toggles a card, drag across cards selects a run, swipe up on the selection plays it. A Play button does the same for players who prefer buttons.
- **Trick area:** each seat's played cards near that seat; the winning play is highlighted as it's decided.
- **Declare button** lights up when you hold a level card that can declare or overturn; it opens a small picker if several suits are possible. When someone tries to overturn your call, a prompt asks you to **Strengthen** or **Let it go**; the draw waits for your answer. After the last card, everyone gets a **Last call to declare** prompt with a Pass button.
- **Bury screen:** the host sees 33 cards, selects 8 and confirms. A running count shows points being buried, with a warning that they count double (or more) if the opponents take the last trick.
- **Rebel button** appears only when your hand holds under 20 points.
- **Warnings and forgive:** a banner when a throw fails; the other team gets a Forgive or Take the win choice when a warning loss happens.

## Motion, haptics and sound

| Moment | Animation | Haptic | Sound |
| --- | --- | --- | --- |
| First hand starts | a dice roll picks who draws first | light | dice rattle |
| Card dealt to you | slides from the deck into the fan | light | soft tick |
| Your turn | your fan lifts slightly, a pulse on the seat | medium | chime |
| Card selected | card rises 12 pt | selection | none |
| Cards played | fly to the trick area | light | card snap |
| Trick won | cards sweep to the winner; points fly to the pile | success (if your team) | swish |
| Declaration / overturn | King suit badge flips | heavy | stamp |
| Hand result | scoreboard slides up | success or warning | short jingle |

Animations run on the UI thread with Reanimated, driven by `lastEvent` from each view. Sounds and haptics follow the phone's silent and reduce-motion settings and have an in-app toggle.

## Turn alerts (phase 1)

No push in Expo Go. While the app is open: sound, haptic and a pulsing banner. If the app is in the background, the player sees the table waiting when they return. Push notifications arrive with standalone builds (phase 2).

## Card art

Our own SVG designs: four suit symbols, rank glyphs, two joker designs, one card back. King-family cards get a small crown marker so new players can see trump at a glance.

## Accessibility

- Every card has an accessibility label ("Ten of hearts, King card").
- Dynamic type scales labels; card faces stay legible at the largest sizes by fanning less.
- Colour is never the only signal: suits use shape and colour, teams use name and colour.

## Web fallback

The same app exported with `expo export --platform web`, served by the Worker. It is used by friends without Expo Go and for quick testing on a laptop. Haptics are absent there; everything else works.

## Testing

- Component tests with `jest-expo` and React Native Testing Library: hand sorting, selection, the Declare and Rebel button states, the bury screen.
- A fake server (in-process `TableRoom` with the real engine) for screen tests of a full hand.
- Manual play-testing in Expo Go on one iPhone and one Android phone before each release.

## Implementation status (first app PR)

Built: Home (new table, join by code, resume), the table screen with lobby (invite, seats, swaps, warning setting, start), the game (top bar, seats placed around you, trick area, declaration, status line, action buttons for every prompt, tap-to-select hand, bury count, result panel, next hand, pause), reconnect with backoff, the device token, and haptics on phones.

Look (second app PR): our own SVG card faces and backs (corner index with a crown on King cards, centre suit, star jokers, lattice back), a felt gradient table with seat avatars (initials, team-colour rings, host crown, card count, a pulsing glow for whoever must act), a scoreboard with team levels and a King chip, a curved hand fan, cards that slide in from the player who played them, and tricks that are gathered to the winner and turned face down. Motion uses React Native's Animated API, which runs in Expo Go and on web.

Christmas look (`src/lib/season.ts`, `src/components/christmas.tsx`, `Snow.tsx`, `src/cardArt/santa.ts`): from 1 December to 6 January the figures wear Santa hats (seats 0 and 2) or elf hats (seats 1 and 3) and striped scarves, the host keeps the crown, both jokers become Santa (colour for the big joker, black and white for the small one), the tablecloth turns green with a candy-cane band, snowflakes and holly, and snow falls over the background. A switch on the home screen (Auto, On, Off) overrides the date for that phone.

Not yet: swipe-to-play gestures, sounds, the rules screen, and a Declare picker (each option is its own button). Pure logic (`src/lib`: sorting, seats, declare options, controls, connection) is tested with Vitest rather than jest-expo; screens were checked by playing a full hand in the web build against `wrangler dev`.

## Open questions

1. Portrait only, or support landscape on tablets?
2. Should the hand sort be configurable (suit order, King family left or right)?
