# eighty-points
Eighty points is a fun card game.

See [docs/SPEC.md](docs/SPEC.md) for the rules spec and the app design, [docs/adr](docs/adr/README.md) for architecture decisions, and [docs/design](docs/design/README.md) for component designs.

## Development

Requires Node 22+ and pnpm (`corepack enable`).

```sh
pnpm install
pnpm test        # run all tests
pnpm typecheck   # type-check all packages
```

Packages:

- `packages/engine`: the rules engine (pure TypeScript), see [docs/design/engine.md](docs/design/engine.md).
- `packages/protocol`: app-to-server messages with Zod validation, see [docs/design/protocol.md](docs/design/protocol.md).
- `apps/server`: Cloudflare Worker with one `TableRoom` Durable Object per table, see [docs/design/server.md](docs/design/server.md). Run it locally with `pnpm --filter @eighty-points/server dev`.
- `apps/mobile`: the Expo app, see [docs/design/mobile.md](docs/design/mobile.md). With the server running, `pnpm --filter @eighty-points/mobile start` and open it in Expo Go (set `EXPO_PUBLIC_SERVER_URL` to your computer's LAN address, for example `http://192.168.1.20:8787`), or press `w` for the web version.
