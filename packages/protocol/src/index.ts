/**
 * Messages between the app and a table's room. JSON text frames over one WebSocket
 * per phone per table. See docs/design/protocol.md.
 */
import { z } from 'zod';
import type { CardId, Event, HandResult, Rank, Seat, SeatView, Suit, Team } from '@eighty-points/engine';

export const PROTOCOL_VERSION = 1;

const seat = z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]);
const cardId = z.string().regex(/^(?:[SHDC](?:[2-9]|10|[JQKA])|BJK|SJK)-[01]$/) as unknown as z.ZodType<CardId>;
const rid = { rid: z.string().max(64).optional() };

/** The table's look, picked by its creator so every player sees the same figures and names. */
export const WORLD_IDS = ['classic', 'threekingdoms', 'squad', 'watermargin', 'redchamber', 'journeywest', 'foursymbols', 'immortals', 'beauties', 'tangpoets', 'liaozhai'] as const;
export const THEME_CHOICES = ['auto', 'everyday', 'christmas', 'spring', 'midautumn'] as const;
export type TableLook = { world: (typeof WORLD_IDS)[number]; theme: (typeof THEME_CHOICES)[number] };


/** The cartoon figures a person can pick to sit at the table as. Each seat gets a different one. */
export const FIGURES = ['bear', 'fox', 'frog', 'bunny', 'panda', 'cat', 'owl'] as const;
/** Bots always sit as a robot, so nobody mistakes one for a person. */
export type Figure = (typeof FIGURES)[number] | 'robot';

/** How many ready-made lines players can send (the app holds the words). */
export const QUICK_LINE_COUNT = 12;
/** A player may send one line this often. */
export const SAY_INTERVAL_MS = 2000;
/** How many animated emoji players can throw (the app holds the pictures). */
export const EMOJI_COUNT = 16;
/** A player may throw one emoji this often. */
export const REACT_INTERVAL_MS = 700;

/** How a player sounds on every phone: a man's or woman's voice (or one to fit the figure), and a pitch. */
export const VOICE_KINDS = ['auto', 'man', 'woman'] as const;
export const VOICE_PITCHES = ['low', 'normal', 'high'] as const;
export type VoiceChoice = { kind: (typeof VOICE_KINDS)[number]; pitch: (typeof VOICE_PITCHES)[number] };

export const ClientMessage = z.discriminatedUnion('t', [
  z.object({ t: z.literal('hello'), v: z.number().int(), token: z.string().min(16).max(128), name: z.string().trim().min(1).max(24).optional(), ...rid }),
  z.object({ t: z.literal('sit'), seat, ...rid }),
  z.object({ t: z.literal('figure'), figure: z.enum(FIGURES), ...rid }),
  /** An empty name goes back to the figure's name. */
  z.object({ t: z.literal('rename'), name: z.string().trim().max(24), ...rid }),
  z.object({ t: z.literal('voice'), kind: z.enum(VOICE_KINDS), pitch: z.enum(VOICE_PITCHES), ...rid }),
  z.object({ t: z.literal('swap'), a: seat, b: seat, ...rid }),
  z.object({ t: z.literal('addBots'), ...rid }),
  z.object({ t: z.literal('removeBots'), ...rid }),
  z.object({
    t: z.literal('config'),
    warningLimit: z.union([z.literal(0), z.literal(1), z.literal(2)]).optional(),
    world: z.enum(WORLD_IDS).optional(),
    theme: z.enum(THEME_CHOICES).optional(),
    ...rid,
  }),
  z.object({ t: z.literal('start'), ...rid }),
  z.object({ t: z.literal('nextHand'), ...rid }),
  z.object({ t: z.literal('declare'), cardIds: z.array(cardId).min(1).max(2), ...rid }),
  z.object({ t: z.literal('strengthen'), cardId, ...rid }),
  z.object({ t: z.literal('pass'), ...rid }),
  z.object({ t: z.literal('rebel'), ...rid }),
  z.object({ t: z.literal('agreeRedeal'), ...rid }),
  z.object({ t: z.literal('bury'), cardIds: z.array(cardId).length(8), ...rid }),
  z.object({ t: z.literal('play'), cardIds: z.array(cardId).min(1).max(25), ...rid }),
  z.object({ t: z.literal('forgive'), ...rid }),
  z.object({ t: z.literal('claim'), ...rid }),
  z.object({ t: z.literal('say'), line: z.number().int().min(0).max(QUICK_LINE_COUNT - 1), ...rid }),
  z.object({ t: z.literal('react'), emoji: z.number().int().min(0).max(EMOJI_COUNT - 1), ...rid }),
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
  /** The creator's world and theme. Missing on tables made before the look moved to the table. */
  look?: TableLook;
  /** Test table: every player sees every hand, to check the rules and the bots. */
  testMode?: boolean;
  seats: { seat: Seat; name: string | null; connected: boolean; figure: Figure | null; bot?: boolean; voice?: VoiceChoice }[];
  /** The game as this seat may see it, once started. */
  game?: SeatView;
  /** Test tables only: every hand, the bottom and the buried cards, as they are now. */
  reveal?: Reveal;
};

/** All the hidden cards of the hand being played, sent only at test tables. */
export type Reveal = { hands: CardId[][]; bottom: CardId[]; buried: CardId[] };

/** The last change, for animation. Hidden cards are left out. */
export type PublicEvent = { type: Event['type']; seat?: Seat; cardIds?: CardId[]; result?: HandResult };

export type ErrorCode =
  | 'BAD_MESSAGE' | 'UNAUTHORIZED' | 'UPGRADE_REQUIRED' | 'TABLE_FULL' | 'NOT_YOUR_TURN'
  | 'RULE' | 'NOT_CREATOR' | 'PAUSED' | 'NOT_NOW' | 'SEAT_TAKEN';

export type ServerMessage =
  | { t: 'welcome'; seat: Seat; isCreator: boolean; v: number }
  | { t: 'view'; seq: number; table: TableView; last?: PublicEvent }
  | { t: 'error'; code: ErrorCode; message: string; rule?: string; rid?: string }
  /** A seated player sent one of the ready-made lines, by number. */
  | { t: 'said'; seat: Seat; line: number }
  | { t: 'reacted'; seat: Seat; emoji: number };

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
    case 'RedealCalled':
      // The rebel's cards are laid face up for everyone to check.
      return e.cardIds ? { type: e.type, seat: e.seat, cardIds: [...e.cardIds] } : { type: e.type, seat: e.seat };
    default:
      return 'seat' in e && typeof e.seat === 'number' ? { type: e.type, seat: e.seat } : { type: e.type };
  }
}

/** One event of a finished hand, as one seat may see it in the history. */
export type HistoryEvent = PublicEvent & { level?: Rank; kingSuit?: Suit; points?: number; team?: Team };

/** A table's finished hands, for the history screen, the replay and the export. */
export type TableHistory = {
  code: string;
  you: Seat;
  status: TableStatus;
  look?: TableLook;
  seats: { seat: Seat; name: string | null; figure: Figure | null; bot?: boolean }[];
  /** Events up to the end of the last scored hand: a hand still being played is never included. */
  events: HistoryEvent[];
  testMode?: boolean;
  /** Test tables only: every engine event, hidden cards and the hand in play included, for an exact replay. */
  raw?: Event[];
};

/**
 * What one seat may learn from an event of a hand that is over. Like publicEvent, it keeps other
 * players' draws and the host's bury hidden (the hand result shows the bury), but it also keeps the
 * facts that are hidden only while the hand is played: trick points, the level and the King suit.
 */
export function historyEvent(e: Event, viewer: Seat): HistoryEvent {
  const base: HistoryEvent = publicEvent(e, viewer);
  switch (e.type) {
    case 'HandStarted':
      return { ...base, ...(e.hostSeat !== null ? { seat: e.hostSeat } : {}), ...(e.level ? { level: e.level } : {}) };
    case 'HostAssigned':
      return { ...base, level: e.level };
    case 'BottomRevealed':
      return { ...base, kingSuit: e.kingSuit };
    case 'TrickWon':
      return { ...base, points: e.points };
    case 'WarningIssued':
    case 'WarningLossPending':
    case 'WarningForgiven':
    case 'GameWon':
      return { ...base, team: e.team };
    default:
      return base;
  }
}
