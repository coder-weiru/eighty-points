import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { fullDeck, parseCard, pointsIn, deal, shuffle } from '../src/index.js';

describe('Cards (SPEC: Cards)', () => {
  it('has 108 distinct cards from two 54-card decks', () => {
    const deck = fullDeck();
    expect(deck).toHaveLength(108);
    expect(new Set(deck.map((c) => c.id)).size).toBe(108);
    expect(deck.filter((c) => c.kind === 'joker')).toHaveLength(4);
  });

  it('holds 200 points: eight 5s, eight 10s and eight Ks', () => {
    expect(pointsIn(fullDeck())).toBe(200);
  });

  it('parses every id it produces', () => {
    for (const card of fullDeck()) expect(parseCard(card.id)).toEqual(card);
    expect(() => parseCard('X9-0')).toThrow();
  });
});

describe('Shuffle and deal (ADR 0011, SPEC: Dealing)', () => {
  const seed = (n: number) => Uint8Array.from({ length: 16 }, (_, i) => (n * 31 + i * 7) & 255);

  it('is deterministic for a seed and varies between seeds', () => {
    expect(shuffle(seed(1)).map((c) => c.id)).toEqual(shuffle(seed(1)).map((c) => c.id));
    expect(shuffle(seed(1)).map((c) => c.id)).not.toEqual(shuffle(seed(2)).map((c) => c.id));
  });

  it('deals 25 cards to each seat and 8 to the bottom, losing none', () => {
    fc.assert(
      fc.property(fc.uint8Array({ minLength: 16, maxLength: 16 }), fc.constantFrom(0, 1, 2, 3), (bytes, first) => {
        const { hands, bottom } = deal(shuffle(bytes), first as 0 | 1 | 2 | 3);
        expect(hands.map((h) => h.length)).toEqual([25, 25, 25, 25]);
        expect(bottom).toHaveLength(8);
        const all = [...hands.flat(), ...bottom].map((c) => c.id);
        expect(new Set(all).size).toBe(108);
        expect(pointsIn([...hands.flat(), ...bottom])).toBe(200);
      }),
    );
  });

  it('draws counter-clockwise from the first seat', () => {
    const deck = shuffle(seed(3));
    const { hands } = deal(deck, 2);
    expect(hands[2][0]).toEqual(deck[0]);
    expect(hands[3][0]).toEqual(deck[1]);
    expect(hands[0][0]).toEqual(deck[2]);
  });
});
