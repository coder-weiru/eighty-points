/** Ordering for one hand: effective suit and strength. See SPEC.md "Who wins a trick". */
import type { Card, Rank, Suit } from './cards.js';

export type HandContext = { level: Rank; kingSuit: Suit | null };

/** 'KING' is the King family: jokers, all level cards and the King suit. */
export type EffSuit = Suit | 'KING';

export function effSuit(card: Card, ctx: HandContext): EffSuit {
  if (card.kind === 'joker') return 'KING';
  if (card.rank === ctx.level) return 'KING';
  if (card.suit === ctx.kingSuit) return 'KING';
  return card.suit;
}

export function isKingFamily(card: Card, ctx: HandContext): boolean {
  return effSuit(card, ctx) === 'KING';
}

/**
 * Higher wins. Only compare cards of the same effective suit.
 * Big joker 100, small joker 99, King level card 98, other level cards 97,
 * then A (14) down to 2 with the level rank removed.
 */
export function strength(card: Card, ctx: HandContext): number {
  if (card.kind === 'joker') return card.size === 'big' ? 100 : 99;
  if (card.rank === ctx.level) return card.suit === ctx.kingSuit ? 98 : 97;
  return card.rank;
}

/**
 * Position of a card in its suit's run order, used for consecutive pairs.
 * The level rank is removed, so its neighbours become adjacent.
 * Jokers and level cards have no position: they never join consecutive pairs.
 */
export function runIndex(card: Card, ctx: HandContext): number | null {
  if (card.kind === 'joker' || card.rank === ctx.level) return null;
  return card.rank > ctx.level ? card.rank - 1 : card.rank;
}
