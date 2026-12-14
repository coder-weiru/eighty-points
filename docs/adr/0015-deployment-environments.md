# 0015. Deployment and environments

- Status: Accepted (2026-12-14, as recommended below)
- Date: 2026-12-13

## Context

The client is an Expo app (ADR 0016) delivered through EAS Update, with a web export as fallback, and the server is a Cloudflare Worker with Durable Objects (ADR 0003). The client and server must stay protocol-compatible (ADR 0010). There is one developer and a few friends as users.

## Options

1. **Server and web fallback on Cloudflare, app through EAS Update**: the Worker serves the web export and the game rooms from one deployment; the phone app is published with EAS Update channels (preview and production).
2. Client on a separate static host (for example GitHub Pages), server on Cloudflare.

## Recommendation

Option 1, deployed from GitHub Actions:

- Every pull request runs lint, type check and tests.
- Merging to `main` deploys to a preview environment with its own rooms and storage.
- A tagged release deploys to production.
- The server, the web export and an EAS Update ship from the same commit, so protocol versions match; already-open apps get the "please update" path from ADR 0010.

## Consequences

- One deploy, one domain, no cross-origin setup for WebSockets.
- Preview games never touch production tables.
- A Cloudflare account and an API token stored as a GitHub Actions secret are needed before the first deploy.
