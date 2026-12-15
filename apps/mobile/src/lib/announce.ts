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
