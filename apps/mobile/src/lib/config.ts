/** The game server. Set EXPO_PUBLIC_SERVER_URL for a deployed server; defaults to `wrangler dev`. */
export const SERVER_URL = (process.env.EXPO_PUBLIC_SERVER_URL ?? 'http://localhost:8787').replace(/\/$/, '');

export const wsUrl = (code: string) => `${SERVER_URL.replace(/^http/, 'ws')}/api/tables/${code}/ws`;

/** The link friends tap. Until the invite page is served, it opens the web build at this path. */
export const inviteLink = (code: string) => `${SERVER_URL}/t/${code}`;
