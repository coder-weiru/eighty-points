/** Hand sorting and card labels. Pure functions, tested in Node. */
import { effSuit, isKingFamily, parseCard, rankLabel, strength, type Card, type CardId, type HandContext, type Rank, type Suit } from '@eighty-points/engine';

export const SUIT_SYMBOL: Record<Suit, string> = { S: '♠', H: '♥', D: '♦', C: '♣' };
export const SUIT_NAME: Record<Suit, string> = { S: 'spades', H: 'hearts', D: 'diamonds', C: 'clubs' };
const SUIT_ORDER: Suit[] = ['S', 'H', 'C', 'D']; // alternate colours

/**
 * Sorts a hand by effective suit, then strength, with the King family on the right.
 * Before the King suit is known (during the draw) level cards and jokers still go right.
 */
export function sortHand(ids: readonly CardId[], level: Rank | null, kingSuit: Suit | null): CardId[] {
  const ctx: HandContext = { level: level ?? 2, kingSuit };
  const group = (c: Card) => {
    const s = level === null && c.kind === 'normal' ? c.suit : effSuit(c, ctx);
    return s === 'KING' ? 4 : SUIT_ORDER.indexOf(s);
  };
  const within = (c: Card) => {
    // In the King family, the King suit's plain cards come first, then level cards, then jokers.
    if (level === null) return c.kind === 'joker' ? 100 + (c.size === 'big' ? 1 : 0) : c.rank;
    const base = strength(c, ctx);
    return c.kind === 'normal' && c.rank === level && c.suit !== kingSuit ? base * 10 + SUIT_ORDER.indexOf(c.suit) : base * 10;
  };
  return [...ids]
    .map((id) => ({ id, c: parseCard(id) }))
    .sort((a, b) => group(a.c) - group(b.c) || within(a.c) - within(b.c) || a.id.localeCompare(b.id))
    .map((x) => x.id);
}

export function cardFace(id: CardId): { rank: string; suit: string; red: boolean; joker: boolean } {
  const c = parseCard(id);
  if (c.kind === 'joker') return { rank: 'JOKER', suit: c.size === 'big' ? '★' : '☆', red: c.size === 'big', joker: true };
  return { rank: rankLabel(c.rank), suit: SUIT_SYMBOL[c.suit], red: c.suit === 'H' || c.suit === 'D', joker: false };
}

const RANK_WORD: Record<number, string> = { 11: 'Jack', 12: 'Queen', 13: 'King', 14: 'Ace' };

export function cardLabel(id: CardId, level: Rank | null, kingSuit: Suit | null): string {
  const c = parseCard(id);
  const name = c.kind === 'joker' ? `${c.size === 'big' ? 'Big' : 'Small'} joker` : `${RANK_WORD[c.rank] ?? c.rank} of ${SUIT_NAME[c.suit]}`;
  return level !== null && isKingFamily(c, { level, kingSuit }) ? `${name}, King card` : name;
}

export function isKingCard(id: CardId, level: Rank | null, kingSuit: Suit | null): boolean {
  if (level === null) return false;
  return isKingFamily(parseCard(id), { level, kingSuit });
}
