/** Cards, the 108-card double deck, and point values. See SPEC.md "Cards". */

export type Suit = 'S' | 'H' | 'D' | 'C';
export const SUITS: readonly Suit[] = ['S', 'H', 'D', 'C'];

/** 11 = J, 12 = Q, 13 = K, 14 = A. */
export type Rank = 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14;
export const RANKS: readonly Rank[] = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];

export type Copy = 0 | 1;
export type CardId = string;

export type NormalCard = { id: CardId; kind: 'normal'; suit: Suit; rank: Rank; copy: Copy };
export type JokerCard = { id: CardId; kind: 'joker'; size: 'small' | 'big'; copy: Copy };
export type Card = NormalCard | JokerCard;

const RANK_LABELS: Record<Rank, string> = {
  2: '2', 3: '3', 4: '4', 5: '5', 6: '6', 7: '7', 8: '8', 9: '9', 10: '10',
  11: 'J', 12: 'Q', 13: 'K', 14: 'A',
};

export function rankLabel(rank: Rank): string {
  return RANK_LABELS[rank];
}

export function normal(suit: Suit, rank: Rank, copy: Copy = 0): NormalCard {
  return { id: `${suit}${RANK_LABELS[rank]}-${copy}`, kind: 'normal', suit, rank, copy };
}

export function joker(size: 'small' | 'big', copy: Copy = 0): JokerCard {
  return { id: `${size === 'big' ? 'BJK' : 'SJK'}-${copy}`, kind: 'joker', size, copy };
}

/** Both decks, in a fixed order: 108 cards. */
export function fullDeck(): Card[] {
  const cards: Card[] = [];
  for (const copy of [0, 1] as const) {
    for (const suit of SUITS) for (const rank of RANKS) cards.push(normal(suit, rank, copy));
    cards.push(joker('small', copy), joker('big', copy));
  }
  return cards;
}

const LABEL_TO_RANK = new Map<string, Rank>(RANKS.map((r) => [RANK_LABELS[r], r]));

/** Parses an id such as "S10-0", "HA-1", "SJ-0" (jack of spades) or "BJK-0" (big joker). Throws on a bad id. */
export function parseCard(id: CardId): Card {
  const m = /^(?:(BJK|SJK)|([SHDC])(10|[2-9JQKA]))-([01])$/.exec(id);
  if (!m) throw new Error(`Bad card id: ${id}`);
  const copy = Number(m[4]) as Copy;
  if (m[1]) return joker(m[1] === 'BJK' ? 'big' : 'small', copy);
  const rank = LABEL_TO_RANK.get(m[3]!);
  if (!rank) throw new Error(`Bad card id: ${id}`);
  return normal(m[2] as Suit, rank, copy);
}

/** 5s are worth 5, 10s and Ks are worth 10. */
export function cardPoints(card: Card): number {
  if (card.kind !== 'normal') return 0;
  if (card.rank === 5) return 5;
  if (card.rank === 10 || card.rank === 13) return 10;
  return 0;
}

export function pointsIn(cards: readonly Card[]): number {
  return cards.reduce((sum, c) => sum + cardPoints(c), 0);
}

/** True for the two copies of the same face (same suit and rank, or same joker). */
export function sameFace(a: Card, b: Card): boolean {
  if (a.kind === 'joker' || b.kind === 'joker') {
    return a.kind === 'joker' && b.kind === 'joker' && a.size === b.size;
  }
  return a.suit === b.suit && a.rank === b.rank;
}

/** A key shared by the two copies of a face. */
export function faceKey(card: Card): string {
  return card.id.slice(0, -2);
}
