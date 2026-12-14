import { describe, expect, it } from 'vitest';
import { effSuit, strength, type HandContext } from '../src/index.js';
import { c } from './helpers.js';

const ctx: HandContext = { level: 2, kingSuit: 'S' };

describe('Card order (SPEC: Who wins a trick)', () => {
  it('puts jokers, level cards and the King suit in the King family', () => {
    expect(c('BJK', 'SJK', 'H2', 'S9').map((x) => effSuit(x, ctx))).toEqual(['KING', 'KING', 'KING', 'KING']);
    expect(effSuit(c('H9')[0]!, ctx)).toBe('H');
  });

  it('orders big joker > small joker > King 2 > other 2s > King suit A ... 3', () => {
    const order = c('BJK', 'SJK', 'S2', 'H2', 'SA', 'SK', 'S3').map((x) => strength(x, ctx));
    expect([...order].sort((a, b) => b - a)).toEqual(order);
    expect(new Set(order).size).toBe(order.length);
  });

  it('ranks the other-suit level cards equally', () => {
    expect(strength(c('H2')[0]!, ctx)).toBe(strength(c('D2')[0]!, ctx));
  });

  it('places the level card above A when playing 2', () => {
    const plain: HandContext = { level: 2, kingSuit: 'S' };
    expect(strength(c('H2')[0]!, plain)).toBeGreaterThan(strength(c('HA')[0]!, plain));
  });
});
