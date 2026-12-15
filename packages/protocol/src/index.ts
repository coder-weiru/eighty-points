/**
 * Messages between the app and a table's room. JSON text frames over one WebSocket
 * per phone per table. See docs/design/protocol.md.
 */
import { z } from 'zod';
import type { CardId, Event, HandResult, Seat, SeatView } from '@eighty-points/engine';

export const PROTOCOL_VERSION = 1;

const seat = z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]);
const cardId = z.string().regex(/^(?:[SHDC](?:[2-9]|10|[JQKA])|BJK|SJK)-[01]$/) as unknown as z.ZodType<CardId>;
const rid = { rid: z.string().max(64).optional() };

/** The cartoon figures a person can pick to sit at the table as. Each seat gets a different one. */
export const FIGURES = ['bear', 'fox', 'frog', 'bunny', 'panda', 'cat', 'owl'] as const;
/** Bots always sit as a robot, so nobody mistakes one for a person. */
export type Figure = (typeof FIGURES)[number] | 'robot';

/** The name a player goes by until they give their own: their figure's, e.g. "Fox". */
export const FIGURE_NAMES: Record<Figure, string> = {
  bear: 'Bear',
  fox: 'Fox',
  frog: 'Frog',
  bunny: 'Bunny',
  panda: 'Panda',
  cat: 'Cat',
  owl: 'Owl',
  robot: 'Robot',
};

/** A seat's shown name: the player's own if they gave one, else their figure's (so it follows a figure change). */
export function displayName(name: string, figure: Figure | null | undefined): string {
  return name.trim() || FIGURE_NAMES[figure ?? FIGURES[0]];
}

export const ClientMessage = z.discriminatedUnion('t', [
  z.object({ t: z.literal('hello'), v: z.number().int(), token: z.string().min(16).max(128), name: z.string().trim().min(1).max(24).optional(), ...rid }),
  z.object({ t: z.literal('sit'), seat, ...rid }),
  z.object({ t: z.literal('figure'), figure: z.enum(FIGURES), ...rid }),
  z.object({ t: z.literal('swap'), a: seat, b: seat, ...rid }),
  z.object({ t: z.literal('addBots'), ...rid }),
  z.object({ t: z.literal('removeBots'), ...rid }),
  z.object({ t: z.literal('config'), warningLimit: z.union([z.literal(0), z.literal(1), z.literal(2)]), ...rid }),
  z.object({ t: z.literal('start'), ...rid }),
  z.object({ t: z.literal('nextHand'), ...rid }),
  z.object({ t: z.literal('declare'), cardIds: z.array(cardId).min(1).max(2), ...rid }),
  z.object({ t: z.literal('strengthen'), cardId, ...rid }),
  z.object({ t: z.literal('pass'), ...rid }),
  z.object({ t: z.literal('rebel'), ...rid }),
  z.object({ t: z.literal('bury'), cardIds: z.array(cardId).length(8), ...rid }),
  z.object({ t: z.literal('play'), cardIds: z.array(cardId).min(1).max(25), ...rid }),
  z.object({ t: z.literal('forgive'), ...rid }),
  z.object({ t: z.literal('claim'), ...rid }),
  z.object({ t: z.literal('pause'), ...rid }),
  z.object({ t: z.literal('resume'), ...rid }),
  z.object({ t: z.literal('abandon'), ...rid }),
]);
export type ClientMessage = z.infer<typeof ClientMessage>;

/** Parses one text frame. Returns null for anything that isn't a valid message. */
export function parseClientMessage(text: string): ClientMessage | null {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return null;
  }
  const r = ClientMessage.safeParse(raw);
  return r.success ? r.data : null;
}

export type TableStatus = 'lobby' | 'playing' | 'paused' | 'over' | 'abandoned';

export type TableView = {
  code: string;
  /** The seat this view is for (it can change when the creator swaps seats). */
  you: Seat;
  status: TableStatus;
  creatorSeat: Seat;
  warningLimit: 0 | 1 | 2;
  seats: { seat: Seat; name: string | null; connected: boolean; figure: Figure | null; bot?: boolean }[];
  /** The game as this seat may see it, once started. */
  game?: SeatView;
};

/** The last change, for animation. Hidden cards are left out. */
export type PublicEvent = { type: Event['type']; seat?: Seat; cardIds?: CardId[]; result?: HandResult };

export type ErrorCode =
  | 'BAD_MESSAGE' | 'UNAUTHORIZED' | 'UPGRADE_REQUIRED' | 'TABLE_FULL' | 'NOT_YOUR_TURN'
  | 'RULE' | 'NOT_CREATOR' | 'PAUSED' | 'NOT_NOW' | 'SEAT_TAKEN';

export type ServerMessage =
  | { t: 'welcome'; seat: Seat; isCreator: boolean; v: number }
  | { t: 'view'; seq: number; table: TableView; last?: PublicEvent }
  | { t: 'error'; code: ErrorCode; message: string; rule?: string; rid?: string };

/** WebSocket close codes the room uses. */
export const CLOSE = { UNAUTHORIZED: 4401, UPGRADE: 4426, RATE: 4429, REPLACED: 4000 } as const;

/** What one seat may learn from an engine event. */
export function publicEvent(e: Event, viewer: Seat): PublicEvent {
  switch (e.type) {
    case 'CardDrawn':
      return e.seat === viewer ? { type: e.type, seat: e.seat, cardIds: [e.cardId] } : { type: e.type, seat: e.seat };
    case 'Declared':
    case 'OverturnRequested':
    case 'Overturned':
    case 'CardsPlayed':
      return { type: e.type, seat: e.seat, cardIds: [...e.cardIds] };
    case 'Strengthened':
      return { type: e.type, seat: e.seat, cardIds: [e.cardId] };
    case 'ThrowFailed':
      return { type: e.type, seat: e.seat, cardIds: [...e.forced] };
    case 'Buried':
      return e.seat === viewer ? { type: e.type, seat: e.seat, cardIds: [...e.cardIds] } : { type: e.type, seat: e.seat };
    case 'HandScored':
      return { type: e.type, result: e.result };
    default:
      return 'seat' in e && typeof e.seat === 'number' ? { type: e.type, seat: e.seat } : { type: e.type };
  }
}
