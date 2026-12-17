import { describe, expect, it } from 'vitest';
import { chooseBury, parseCard, cardPoints } from '../src/index.js';
import { ids } from './game-helpers.js';

const ctx = { level: 3 as const, kingSuit: 'H' as const };
const cards = (...xs: string[]) => ids(...xs).map(parseCard);

describe('Bot bury (host picks 8 cards for the bottom)', () => {
  it('keeps point cards, Aces, pairs and King cards when it has low plain cards to spare', () => {
    // 33 cards: King cards (hearts, 3s, jokers), points (5, 10, K), Aces, a pair, and plenty of low cards.
    const hand = cards(
      'BJK', 'SJK', 'H3', 'S3', 'HA', 'H9', 'H4',
      'SA', 'SK', 'S10', 'S5', 'S4', 'S6', 'S7', 'S8',
      'CA', 'CK', 'C10', "C9", "C9'", 'C2', 'C4', 'C6',
      'DA', 'DK', 'D5', 'D2', 'D4', 'D6', 'D7', 'D8', 'DJ', 'DQ',
    );
    expect(hand).toHaveLength(33);
    const buried = chooseBury(hand, ctx);
    expect(buried).toHaveLength(8);
    expect(buried.every((c) => cardPoints(c) === 0)).toBe(true);
    expect(buried.some((c) => c.kind === 'normal' && (c.rank === 14 || c.suit === 'H' || c.rank === 3))).toBe(false);
    expect(buried.some((c) => c.kind === 'joker')).toBe(false);
    expect(buried.map((c) => c.id)).not.toContain('C9');
  });

  it('prefers emptying a short suit', () => {
    const hand = cards(
      'BJK', 'SJK', 'H3', 'S3', 'D3', 'HA', 'HQ', 'HJ', 'H9', 'H8', 'H7',
      'C2', 'C4', // a short suit: two low clubs
      'SA', 'SQ', 'SJ', 'S9', 'S8', 'S7', 'S6', 'S4', 'S2',
      'DA', 'DQ', 'DJ', 'D9', 'D8', 'D7', 'D6', 'D4', 'D2', 'H6', 'H2',
    );
    expect(hand).toHaveLength(33);
    const buried = chooseBury(hand, ctx).map((c) => c.id);
    expect(buried).toEqual(expect.arrayContaining(ids('C2', 'C4')));
  });
});
