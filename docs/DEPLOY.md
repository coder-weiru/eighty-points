# Deploying

One Cloudflare Worker serves everything: the game API and WebSockets (`/api/*`), the invite page (`/t/CODE`) and the web build of the app (every other path; tables open at `/play/CODE`). The config is `apps/server/wrangler.jsonc`.

## First time, on your Mac

```sh
git pull
pnpm install
pnpm --filter @eighty-points/server exec wrangler login   # opens the browser once
pnpm release                                               # builds the web app, then deploys
```

`wrangler deploy` prints the address, such as `https://eighty-points.<your-subdomain>.workers.dev`. Open it on a phone to play, and send friends the invite link from the lobby.

The free Workers plan covers this: SQLite-backed Durable Objects are included.

## Test tables (author only)

To create test tables, where everyone sees every hand, set your own secret author key once:

```sh
pnpm --filter @eighty-points/server exec wrangler secret put AUTHOR_KEY   # type any long secret
```

Then on your phone, tap **Author** at the bottom of the home screen, enter the same key, and tap Unlock. A Test table switch appears above New table. Without the secret, nobody can create test tables.

## Later deploys

Run `pnpm release` again. Tables in progress keep their state; players reconnect on their own.

## The phone app (Expo Go)

The native app needs the deployed address at build time:

```sh
EXPO_PUBLIC_SERVER_URL=https://eighty-points.<your-subdomain>.workers.dev pnpm --filter @eighty-points/mobile start
```

When the app is published as an Expo update, put its `exp://` link in `vars.APP_URL` in `wrangler.jsonc`; the invite page then shows an "Open in the app" button. Until then it offers only "Play in the browser".
