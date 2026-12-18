# 80 Points: rules spec and design

Last updated Dec 13, 2026

## Overview

80 Points is a four-player partnership card game: two teams of two, two decks, and a climb through levels from 2 to Ace. The first version is a phone game where four friends join one table by invitation and each plays from their own hand, simulating real play at the table.

- **Who plays:** exactly 4 people, invited by link through text message, email or a phone contact.
- **What it simulates:** card-by-card dealing, live trump ("King") declaration during the deal, and trick play in counter-clockwise order.
- **Out of scope for v1:** strangers matchmaking, rankings, and computer players (bots may come later as stand-ins).

Rules below are recorded as Wei Ru described them. Where a rule is missing or ambiguous, the gap is listed under Open questions rather than guessed.

## Rules spec

Each hand, the host team defends and the opposing team tries to capture 80 of the 200 points in the two decks. The result moves one team up the levels from 2 toward Ace.

### Terms

| Term | Meaning |
| --- | --- |
| Host | The player whose team defends this hand; the host leads the first trick. |
| Host team | The host and their partner. |
| Opponents | The other team, trying to capture points. |
| Level | Each team's current rank, starting at 2 and climbing to Ace. The hand is played at the host team's level. |
| Level card | Any card whose rank equals the current level (for example every 2 when playing 2). |
| King suit | The trump suit declared during the deal. |
| King cards | All trumps: the King suit and all level cards. Jokers are not King cards, but they outrank every King card and play as part of the King family (see Following rules). |
| King level card | The level card in the King suit, called "King 2", "King 3" and so on. It beats the level cards of the other suits. |
| Throw | Several top combinations of one suit led together in a single play. |
| Warning | A penalty recorded when a throw fails. |
| Trick | One round where each of the 4 players plays the same number of cards. |

### Players and seating

- 4 players in 2 teams. Partners sit facing each other.
- Play goes counter-clockwise.

### Cards

- Two standard 54-card decks including jokers: 108 cards in total (4 players x 25, plus 8 in the bottom).
- After shuffling, each player receives 25 cards. The last 8 cards are the bottom, which goes to the host.
- Point cards: each 5 is worth 5 points, each 10 is worth 10, each K is worth 10. With two decks that is 8 fives, 8 tens and 8 kings, so 200 points in all.

### Dealing and choosing the first host

- Players draw one card at a time from the shuffled stack, in counter-clockwise order, until each holds 25. The last 8 cards stay face down as the bottom. The app simulates this draw so it feels like the table.
- For the very first hand, a random pick decides who draws first (a dice roll at a real table), and the **first player to declare** becomes the host and takes the 8 bottom cards. They stay host even if another player overturns with a pair: the overturn changes only the King suit. If nobody declares, the first player to draw a 2 becomes the host. In later hands, the host draws first.
- After that, the host is always a player of the team that won the hand, and it is the one who sits next to the previous host. In practice:
  - If the host team wins again, the host passes to their partner, so the two partners alternate.
  - If the opponents take over, the opponent next counter-clockwise from the previous host becomes host.

### Declaring the King suit

- At any time during the draw, a player holding a card of the current level may show it to declare that card's suit as the King suit. It does not have to be the card just drawn.
- A single-card declaration can be overturned by another player showing a pair: two identical level cards (same suit and rank).
- A pair declaration is final. A later pair cannot overturn it.
- **An overturn takes effect at once.** The pair is shown on the table and becomes the call; nobody else is asked. Only the first overturn counts, because a pair is final. An overturn changes only the King suit: the overturning player does not become host.
- **Strengthening:** the one exception is when the original declarer holds a second identical level card at that moment. Then the draw pauses and asks only them: show it, and their call becomes a pair and stands; pass, and the overturn stands. If they don't hold it yet, the overturn takes effect at once, but a matching card they draw later still counts: when the draw ends, the bottom waits while they may show it to win the suit back as a pair, or pass and let the overturn stand.
- **Alerts:** when a player draws a level card, or holds a pair that could overturn, the app boxes those cards in gold, raises them in the hand, buzzes the phone and lights the Declare button. Each call is announced aloud in the voice of the caller's figure. Every play is called out too ("Pair of Kings!", "Tractor!", "Cut in!"), and each spoken line shows in a speech bubble by the speaker until the next one. Bubble shapes vary by line: calls and overturns are shouted in a starburst, plays are round pills, quick lines are chat bubbles, and nudges are dashed thought clouds. Colours and lettering match the table's world, with a red and green edge at Christmas. Players can tap 💬 to send one of a dozen ready-made funny lines to the table (no free typing). The same 💬 panel has 16 emoji (😂 👍 😡 🔥 😭 🎉 🤔 😎 🐢 💤 🤡 🙈 🐒 💩 ❤️ 👏); a tapped emoji flies up from the thrower's figure on every phone, each with its own bounce, shake, spin or wobble (at most one throw per player every 0.7 s). Each seat speaks with a man's or woman's voice to fit its figure or hero, and the four seats use different voices from the phone where it has them (English and Chinese). Tapping 🔊 opens a voice menu: sound on or mute, My voice (Auto to fit the figure, Man or Woman), Pitch (Low, Normal, High) and a Test button. The choice is saved on the player's seat, so every phone speaks that player with it. The 🔊 button shows ⚠️ when the browser is blocking speech or has no voice for the language; tapping it plays a sound check and shows how to fix it, and iPhones get a one-time tip about the silent switch. An EN / 中 button on the game screen switches the player's own language.
- **Last call:** after the final card is drawn, the app asks every player once whether they want to declare or overturn. Each player gets one turn only: a declaration or overturn there does not give players who already passed another chance. A player who already declared during the draw isn't asked again, since they can't declare a second time.
- A player who has already declared loses the right to declare again (strengthening aside).
- Jokers cannot be used to declare.
- Once the draw ends, the host and King suit are fixed for the rest of the hand.
- Holding more King cards is the main strategic edge: opponents use them to win tricks with points, and the host team uses them to keep points away.
- If nobody declares by the end of the draw, the 8 bottom cards are turned face up. The first level card shown sets the King suit. If there is none, the suit of the highest-value card is used, and on a tie the first one shown wins.

### The bottom (host's exchange)

The host's main advantage is 8 extra cards to choose from.

- After the draw, the host picks up the 8 bottom cards, giving them 33.
- The host chooses any 8 cards to bury, face down and unseen by anyone else, and keeps 25.
- The buried cards sit out of play for the rest of the hand.
- The host may bury any cards. Usually they keep King cards and may hide point cards in the bottom.
- Buried points are not safe. If the opponents win the last trick, they score the bottom's points doubled (for example, a buried 10 and K score 40), or 4 times if they win it with a pair (see Special rules). These points count toward their total and can lift them past 80, so hiding points is a gamble.

### Playing tricks

- The host leads the first trick by choosing card(s) from their hand.
- The other three follow in counter-clockwise order.
- The winner of each trick leads the next one.
- Cards are played face up, one player after another, so everyone sees each play as it happens. Once a trick is complete, the winner collects it and its cards are turned face down. Nobody may look back at earlier tricks. The exception is point cards (5s, 10s and Kings) won by the non-host side: they are laid face up, with their suits showing, next to the first player on that side to win points, and every later point card they win joins that pile. In the app, a finished trick stays face up for a moment, then turns over, and the other side's point pile stays on the table with its running total.
- The hand is always played out until every card is gone, even after the opponents pass 80, because more points can still raise their level.
- The last trick has no bonus of its own, but it decides who scores the bottom (see The bottom).

### Following rules

- Followers must play the same suit as the lead. King cards and jokers together count as one suit for this purpose: when King cards are led, a player with no other King cards must follow with jokers.
- If the lead is a pair (for example two 4s), followers must play a pair of that suit if they have one. Without a pair, they must still play two cards of that suit if they have them. Only when the suit runs out may they play other cards. If the lead is consecutive pairs, a follower who has consecutive pairs in that suit must play them; otherwise any pairs of that suit, then other cards of the suit.
- A player who has run out of the led suit chooses freely: play King cards or jokers to try to win the trick, or discard any other cards.
- To beat a pair or consecutive pairs with King cards, the King cards must have the same shape: a King pair beats a pair, King consecutive pairs beat consecutive pairs.

### Consecutive pairs

- Two or more pairs of the same suit with adjacent ranks, such as 2-2-3-3. They beat any lead of the same size that is not consecutive pairs: if the lead is 2-2-3-3 and a follower has only 8-8 and 10-10, the lead still wins.
- When the level rank leaves its suit, the ranks on either side become adjacent: playing 5, 4-4-6-6 counts as consecutive.
- Pairs run only from lower to higher, with no wrap-around: K-K-A-A counts, but A-A-2-2 and A-A-2-2-3-3 do not.
- Level-card pairs never join consecutive pairs, not even the King level pair with the King suit's A-A.
- Jokers never form consecutive pairs.
- Pairs must be the same suit to connect. Among King cards, other-suit level pairs connect neither with the King suit's A-A nor with the King level pair.

### Throws

- A leader may play several top combinations of one suit at once, such as A and K-K of spades, when they believe no other player holds anything stronger in that suit. Followers must play the same number of cards.
- If any part of the throw can be beaten by a card another player holds, the throw fails. The leader takes it back, plays only the part that failed (in the example, the single A), and gets a warning. If several parts fail, the leader plays the smallest one: a single before a pair, and the lower of two pairs.
- Before the game, the table sets a warning limit: 0, 1 or 2. A team that goes over the limit loses that hand, unless the other team chooses to forgive it and play on (for example, hoping to score more). If the host team loses this way, it scores as if the opponents reached 80: the opponents host, with no level change. If the opponents lose this way, the host team goes up 1.
- The app knows every hand, so it checks each throw automatically and applies the warning.

### Who wins a trick

- Jokers beat everything. The big joker beats the small joker.
- King cards beat all non-King cards.
- Within the same suit, the higher rank wins. Ordinary order is 2 (lowest) up to A (highest).
- Level cards leave their normal place: when playing 2, the order is 3, 4, ... A, then 2 above A.
- The King level card beats the level cards of the other three suits.
- A combination wins only with the same shape as the lead (single, pair, consecutive pairs).
- When two equal cards are played, such as two identical cards from the two decks, the one played first wins (assumed).
- The winner of the trick takes all points in it.

Full order of the cards that beat ordinary suits, highest first:

1. Big joker
2. Small joker
3. King level card (for example King 2)
4. Level cards of the other three suits, equal to each other
5. King suit A, K, Q ... down to its lowest card, skipping the level rank

### Scoring a hand and moving levels

The opponents' captured points decide the result. Points come in steps of 5, and every 40 points is one level step.

| Opponents' points | Next hand's host | Level change |
| --- | --- | --- |
| 0 | Host team keeps hosting | Host team up 3 (for example 2 to 5) |
| 5 to 35 | Host team keeps hosting | Host team up 2 (for example 2 to 4) |
| 40 to 75 | Host team keeps hosting | Host team up 1 (for example 2 to 3) |
| 80 to 115 | Opponents become host | No change: opponents play at their own level |
| 120 to 155 | Opponents become host | Opponents up 1 |
| 160 or more | Opponents become host | Opponents up 2 |

**Must-play levels: 5, 10, J, K and A.** Each team must play each of these levels at least once, so it cannot jump over one it has not yet played. A level change stops at the next must-play level, even after 0 points, under 40 or 120 or more. For example, a host team at 3 that holds the opponents to 0 goes to 5, not 6. Once a team has played a must-play level, its later jumps may pass it.

### Special rules

- **Poor man's rule.** After the draw, and up until the host buries the bottom, a player whose 25 cards hold fewer than 20 points may rebel. The rebel's 25 cards are laid face up on the table so everyone can check the claim, and the cards are redealt only once the other three players have agreed. During the redeal, the first player to announce a card of their own team's level becomes host, and the hand is played at that team's level. The announced card's suit becomes the King suit, and another player can still overturn the suit with a pair, but the first announcer stays host. Players may rebel again after any redeal, with no limit, whenever their 25 cards total under 20 points.
- **Dragging.** If the host team is playing J, and the opponents win the hand and take the last trick with the King suit J, the host team drops to level 2. Likewise at A: winning the last trick with the King suit A drops the host team to J. This applies only the first time a team plays that level.
- **Pair doubling.** If the opponents win the last trick with a pair (King cards or a plain suit), the bottom's points count 4 times instead of 2. With two consecutive pairs they count 8 times (2 x 2 x 2), which is the maximum, even with three or more pairs.

### Winning the game

- Both teams start at level 2. Levels go 2, 3, 4, ... 10, J, Q, K, A.
- A team wins the whole game by passing Ace, by winning a hand while hosting at Ace. A jump past Ace also wins, but only after that team has played Ace once, since A is a must-play level.

## Open questions

All rules questions so far are answered. New ones will be listed here as they come up.

## Product design

One player creates a table and shares an invite link; when four seats are filled, the game deals and everyone plays from their own phone.

### Invitations and the table lobby

1. The host creator opens the app, picks a display name, and taps **New table**.
2. The app makes a short table code and an invite link, and opens the phone's share sheet so the link can go by text message, email, or any chat app. Picking from phone contacts happens through the share sheet too.
3. A friend taps the link. It opens the app if installed (or the web version as a fallback), asks for a name, and seats them.
4. The lobby shows four seats around a table. Players can tap a seat to pick a partner (partners face each other). The creator can swap seats.
5. When all four seats are full, the creator taps **Start**.

No accounts are needed for v1: a player is a name plus a device token, so a dropped player can rejoin the same seat from the same phone.

### Screens

| Screen | What the player sees and does |
| --- | --- |
| Home | New table, join by code, resume a game in progress. The creator of a table can delete it (and its history, for everyone) once the game is over or after a day with no moves; a game still being played can't be deleted. Deleted or expired tables drop off everyone's list. The author's phone, once unlocked with the author key (a server secret), gets a **Test table** switch for New table. At a test table every player can see every hand, the bottom and the buried cards (a Show hands button, or tap a figure to peek at one player, plus the bottom and buried cards when that player is the host), a 🧪 Test table banner tells everyone so, and the history export carries the full game log for an exact replay. Test mode is fixed when the table is made. The unlocked author's phone also lists every table (with who is seated and its state) and can delete any one of them, or all of them, even games being played; tables made before the list existed show only if they are in the author's own Your tables. |
| Lobby | Four seats, team colours, share link, Start button. Behind the ⚙️ settings button: the warning limit (0, 1 or 2) and the table's World and Theme, which only the creator can change. A new table takes the creator's World and Theme from their home screen, and every player at the table sees that look, so names match. Language stays each player's own. Worlds: Summer Night (the classic animals), Three Kingdoms, Time-Travel Squad, Water Margin, Red Chamber, Journey to the West, Four Symbols, Eight Immortals, Four Beauties, Tang Poets and Strange Tales, each with its own figures, table, backdrop and nudge lines. Themes: Everyday, Christmas, 春节 (Spring Festival) and Mid-Autumn; Auto picks Christmas from Dec 1 to Jan 6, 春节 from ten days before Chinese New Year to the Lantern Festival, and Mid-Autumn from a week before the festival to three days after. |
| Deal | Cards arrive one at a time into your hand (one every 0.75 seconds), sorted as they land. A **Declare** button lights up when you hold a level card (or a pair to overturn). The current King suit and who declared it stay on screen. |
| Trick play | Your hand fanned along the bottom; tap cards to select, tap **Play**. Illegal selections are blocked with a short reason ("You must follow hearts"). The other three seats show their played cards in the middle. |
| Hand result | Points captured by the opponents, the level change, and who hosts next. |
| Scoreboard | Both teams' levels from 2 to A, always reachable from the top bar. |

### Table feel

- Each seat's turn is highlighted, with a gentle timer nudge after 30 seconds (no auto-play in v1).
- Point cards taken by the opponents pile up beside their seats, with a running total.
- Your hand is sorted with King cards on the right, in rank order, so a newcomer can see what is trump.
- Short sounds and haptics for your turn, a trick won, and a declaration overturned.

## Technical design

Recommended: a native phone app built with Expo (React Native, TypeScript), with a small server that is the only place the full deck lives. The app gives smooth gestures, haptics and sounds. It is shared with friends for free through Expo Go first; a $99-a-year Apple membership is needed only for iPhone push notifications or the App Store (see ADR 0016).

```mermaid
flowchart LR
  P0[Seat 0 phone, Team A] <-->|WebSocket| S
  P1[Seat 1 phone, Team B] <--> S
  P2[Seat 2 phone, Team A] <--> S
  P3[Seat 3 phone, Team B] <--> S
  subgraph S[Game server, one room per table]
    E[Rules engine: legal plays, tricks, scoring, levels]
    L[Event log: every draw, declare and play, in order]
    H[Hidden state: undealt stack and all four hands]
  end
```

Phones send actions and receive their own view; the server checks every action against the rules engine before it lands in the log.

### Pieces

| Piece | Job |
| --- | --- |
| Rules engine | Pure TypeScript with no network or UI code: deck, shuffle, deal, declarations, legal-play checks, trick winner, scoring, level changes. Fully unit tested. |
| Game server | One room per table. Holds the real game state, runs the rules engine on every action, and sends each player only what that seat may see. |
| Phone client | Expo (React Native) app, with a web export as fallback. Renders the table, sends actions (declare, play cards), and shows the server's answer. Runs the same rules engine locally only to grey out illegal cards early. |
| Invites | A table code plus a link such as `/t/K7QX`; the phone's native share sheet sends it by text, email or contacts. |

### Key decisions

- **The server is the referee.** Clients never receive other players' hands or the undealt stack, so no one can peek by inspecting the app.
- **Event log as the state.** Every action (card drawn, declaration, card played) is appended to a per-table log; the current state is rebuilt from it. This gives free reconnect, replay and debugging.
- **Live connection.** WebSockets push each draw and play to all four phones instantly. A dropped player reconnects with their device token and gets the current view.
- **Dealing pace.** The server deals one card every \~300 ms in counter-clockwise order, so there is real time to declare during the draw, as at the table.
- **Hosting.** Anything that keeps a long-lived room per table fits: Cloudflare Durable Objects, or a single small Node server on Fly.io or Render. Pick once the engine works.

### State model (sketch)

- `Card`: suit (or joker), rank, and deck copy (1 or 2) so the two identical cards stay distinct.
- `Table`: seats 0–3 (partners are 0+2 and 1+3), each team's level, the current host seat.
- `Hand`: level played, King suit, declaration history, each player's cards, tricks played, opponents' points.
- `Trick`: leader seat, the cards each seat played, the winner, the points in it.

### Realtime backend: room service vs Firebase

Recommended: a room service, Cloudflare Workers with one Durable Object per table. 80 Points depends on secret hands, a live paced draw, and "who declared first" races. A single room process that owns the table handles all three naturally. Firebase can work, but every one of those needs extra design.

**Option A, room service.** Each table is one Durable Object: a small program that runs the rules engine, keeps the state in its built-in storage, and holds the four phones' WebSocket connections.

**Option B, Firebase.** Cloud Functions run the rules engine. Firestore stores a public table document plus one private document per player, locked by security rules. Phones listen for changes and Firestore pushes them.

|  | A: Room service (Durable Objects) | B: Firebase (Firestore + Cloud Functions) |
| --- | --- | --- |
| Hidden hands | Natural: the server sends each phone only its own view. | Possible, but needs per-player documents, a server-only place for the bottom, and careful security rules. One rule mistake leaks cards. |
| Live draw at \~300 ms a card | Easy: the room runs a timer and pushes each card. | Awkward: functions are short-lived, so dealing card by card means a long-running function or faked client-side timing. |
| Declaration races and strengthening | Simple: the room handles one action at a time, so "first" is well defined. | Needs Firestore transactions for each declaration. |
| Reconnect after a dropped signal | Write it: the phone reconnects and the room resends its view. | Built in: listeners resume on their own. |
| Player identity | A device token we issue at the invite link. | Firebase anonymous sign-in, ready to use. |
| Cost for friends' games | Free plan: 100,000 requests a day and 5 GB storage. With WebSocket hibernation, 20 incoming messages bill as 1 request and idle tables cost nothing. Paid starts at $5 a month. | Cloud Functions require the pay-as-you-go Blaze plan (card on file). Its free quota includes 50,000 Firestore reads and 20,000 writes a day, far more than a few games use. |
| Amount of our own code | More: the server logic is ours, though small. | Less plumbing, more rules and data-layout design. |

Either option keeps the rules engine as plain TypeScript, so it could move between them later. Prices are from the providers' pages as of December 2026 ([Durable Objects pricing](https://developers.cloudflare.com/durable-objects/platform/pricing), [Firebase pricing plans](https://firebase.google.com/docs/projects/billing/firebase-pricing-plans)).

## Milestones

Build from the rules outward, so each step is playable or testable before the next starts.

1. **Rules settled.** Open questions answered and this spec updated.
2. **Rules engine.** Deck, deal, declarations, legal plays, trick winner, scoring and levels, with tests for every rule above. No UI.
3. **One-phone prototype.** One person plays all four seats on one phone in Expo Go (pass and play), to feel out the rules and the card layout.
4. **Online table.** Game server, lobby, invite link and share sheet; four phones play a full game together.
5. **Polish.** Reconnect, animations, sounds, haptics, and a turn nudge.
6. **Later, optional.** Computer players to fill an empty seat, game history, and App Store / Google Play builds with push notifications.
