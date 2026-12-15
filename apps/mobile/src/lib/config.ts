import { Platform } from 'react-native';

/**
 * The game server. Set EXPO_PUBLIC_SERVER_URL for a deployed server; defaults to `wrangler dev`.
 * The value `self` (used by the release web build, which the Worker serves) means "the origin this page came from".
 */
const configured = process.env.EXPO_PUBLIC_SERVER_URL ?? 'http://localhost:8787';
export const SERVER_URL = (
  configured === 'self' && Platform.OS === 'web' && typeof window !== 'undefined' ? window.location.origin : configured
).replace(/\/$/, '');

export const wsUrl = (code: string) => `${SERVER_URL.replace(/^http/, 'ws')}/api/tables/${code}/ws`;

/** The link friends tap: the Worker's invite page, which offers the browser or the app. */
export const inviteLink = (code: string) => `${SERVER_URL}/t/${code}`;

/**
 * Where the app shows a table. On the web, `/t/CODE` is the Worker's invite page, so the web app keeps its
 * tables at `/play/CODE`; a refresh there stays in the game. Native apps use `/t/CODE` (deep links).
 */
export const tablePath = (code: string) => (Platform.OS === 'web' ? `/play/${code}` : `/t/${code}`);
