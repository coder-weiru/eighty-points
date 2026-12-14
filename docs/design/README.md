# Component designs

Detailed designs, one per component, built on [SPEC.md](../SPEC.md) and the [ADRs](../adr/README.md).

| Component | Doc | Code location |
| --- | --- | --- |
| Rules engine | [engine.md](engine.md) | `packages/engine` |
| Message protocol | [protocol.md](protocol.md) | `packages/protocol` |
| Game server (Durable Objects) | [server.md](server.md) | `apps/server` |
| Phone app (Expo) | [mobile.md](mobile.md) | `apps/mobile` |
| Invites and identity | [invites-identity.md](invites-identity.md) | `apps/server`, `apps/mobile` |

Each doc ends with its open questions. Build order follows the spec's milestones: engine first, then protocol and server, then the app.
