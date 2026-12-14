# 0015. Deployment and environments

- Status: Proposed
- Date: 2026-12-13

## Context

The client is a static PWA and the server is a Cloudflare Worker with Durable Objects (ADR 0003). The client and server must stay protocol-compatible (ADR 0010). There is one developer and a few friends as users.

## Options

1. **Everything on Cloudflare**: the Worker serves the static client assets and the game rooms from one deployment, with a preview environment and production.
2. Client on a separate static host (for example GitHub Pages), server on Cloudflare.

## Recommendation

Option 1, deployed from GitHub Actions:

- Every pull request runs lint, type check and tests.
- Merging to `main` deploys to a preview environment with its own rooms and storage.
- A tagged release deploys to production.
- Client and server ship together, so their protocol versions always match; already-open phones get the "please refresh" path from ADR 0010.

## Consequences

- One deploy, one domain, no cross-origin setup for WebSockets.
- Preview games never touch production tables.
- A Cloudflare account and an API token stored as a GitHub Actions secret are needed before the first deploy.
