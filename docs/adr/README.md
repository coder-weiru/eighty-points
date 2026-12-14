# Architecture decision records

Each file records one decision: the context, what was decided, and what follows from it. Status is **Accepted** (decided, reflected in [SPEC.md](../SPEC.md)) or **Proposed** (a recommendation waiting for a decision).

| ADR | Title | Status |
| --- | --- | --- |
| [0001](0001-pwa-web-app.md) | Ship as a web app (PWA), not native apps | Superseded by 0016 |
| [0002](0002-authoritative-game-server.md) | Authoritative game server holds all hidden state | Accepted |
| [0003](0003-durable-objects-room-per-table.md) | Cloudflare Durable Objects, one room per table | Accepted |
| [0004](0004-event-log-source-of-truth.md) | Event log as the source of truth | Accepted |
| [0005](0005-typescript-shared-rules-engine.md) | TypeScript with a pure, shared rules engine | Accepted |
| [0006](0006-no-accounts-device-tokens.md) | No accounts in v1: names, device tokens, invite links | Accepted |
| [0007](0007-app-enforces-rules.md) | The app enforces every rule call | Accepted |
| [0008](0008-monorepo-layout.md) | Monorepo with pnpm workspaces | Accepted |
| [0009](0009-client-framework-card-rendering.md) | React client with DOM/CSS cards | Superseded by 0016 |
| [0010](0010-message-protocol.md) | Typed message protocol with per-seat snapshots | Accepted |
| [0011](0011-shuffle-randomness.md) | Secure shuffle with a stored seed | Accepted |
| [0012](0012-timeouts-disconnects.md) | Timeouts and disconnects | Accepted |
| [0013](0013-testing-strategy.md) | Testing strategy for the rules engine | Accepted |
| [0014](0014-configurable-house-rules.md) | Configurable house rules per table | Accepted |
| [0015](0015-deployment-environments.md) | Deployment and environments | Accepted |
| [0016](0016-expo-react-native-client.md) | Native phone app with Expo (React Native), free distribution first | Accepted |

New ADRs copy [template.md](template.md) and take the next number. An accepted ADR is not edited to change its decision; a new ADR supersedes it.
