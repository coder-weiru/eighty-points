/** What a player calls out loud when they declare, overturn or strengthen. Pure, so it can be tested. */
import { parseCard, type CardId, type Seat, type Suit } from '@eighty-points/engine';

export type CallState = {
  declaration: { seat: Seat; cardIds: CardId[]; locked: boolean } | null;
  pendingOverturn: { seat: Seat; cardIds: CardId[] } | null;
} | null;

const SUIT_NAME: Record<Suit, string> = { S: 'spades', H: 'hearts', D: 'diamonds', C: 'clubs' };

const suitOf = (ids: CardId[]): string => {
  const c = parseCard(ids[0]!);
  return c.kind === 'normal' ? SUIT_NAME[c.suit] : 'jokers';
};

/** The announcement for a change in the call, with who says it, or null when nothing new was called. */
export function announcement(prev: CallState, next: CallState): { seat: Seat; text: string } | null {
  if (!next) return null;
  const p = prev?.declaration ?? null;
  const n = next.declaration;
  const pend = next.pendingOverturn;
  if (pend && (!prev?.pendingOverturn || prev.pendingOverturn.seat !== pend.seat)) {
    return { seat: pend.seat, text: `Overturn! A pair of ${suitOf(pend.cardIds)}!` };
  }
  if (!n) return null;
  if (!p) return { seat: n.seat, text: n.cardIds.length === 2 ? `A pair of ${suitOf(n.cardIds)}!` : `I call ${suitOf(n.cardIds)}!` };
  if (p.seat === n.seat && n.cardIds.length > p.cardIds.length) return { seat: n.seat, text: `Strengthen! ${suitOf(n.cardIds)} stay!` };
  // An overturn that had to wait was already announced when it was made.
  if (p.seat !== n.seat && prev?.pendingOverturn?.seat !== n.seat) return { seat: n.seat, text: `Overturn! A pair of ${suitOf(n.cardIds)}!` };
  return null;
}

/** How long a player may think before the table teases them, and how many times it does. */
export const NUDGE_AFTER_MS = 20_000;
export const NUDGE_TIMES = 3;

const NUDGES = [
  'Wake up, {name}! Are you still playing?',
  'Hello? Earth to {name}!',
  'Yoo-hoo, {name}! Your turn, dude!',
  '{name}, the cards will not play themselves!',
  'Did {name} fall asleep? Somebody poke them!',
  'Any day now, {name}!',
];
const FESTIVE_NUDGES = [
  'Tick tock, {name}! Santa is waiting!',
  'Hey {name}, no napping by the fireplace!',
  'Ho ho hold on, {name}, is it your turn?',
];

/** A teasing line for a slow player. `n` picks the line, so repeats vary. */
export function nudgeLine(name: string, n: number, festive: boolean): string {
  const lines = festive ? [...FESTIVE_NUDGES, ...NUDGES] : NUDGES;
  return lines[Math.abs(n) % lines.length]!.replace('{name}', name);
}
