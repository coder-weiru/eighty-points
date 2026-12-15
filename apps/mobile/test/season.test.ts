import { describe, expect, it } from 'vitest';
import { SANTA_FACES } from '../src/cardArt/santa';
import { festiveFor, isChristmasSeason } from '../src/lib/season';

describe('Christmas season', () => {
  it('runs from 1 December to 6 January', () => {
    expect(isChristmasSeason(new Date(2026, 10, 30))).toBe(false);
    expect(isChristmasSeason(new Date(2026, 11, 1))).toBe(true);
    expect(isChristmasSeason(new Date(2026, 11, 25))).toBe(true);
    expect(isChristmasSeason(new Date(2027, 0, 6))).toBe(true);
    expect(isChristmasSeason(new Date(2027, 0, 7))).toBe(false);
    expect(isChristmasSeason(new Date(2027, 6, 4))).toBe(false);
  });

  it('can be switched on or off whatever the date', () => {
    const july = new Date(2027, 6, 4);
    const xmas = new Date(2026, 11, 25);
    expect(festiveFor('auto', july)).toBe(false);
    expect(festiveFor('on', july)).toBe(true);
    expect(festiveFor('off', xmas)).toBe(false);
  });

  it('has a Santa face for each joker, in the card box', () => {
    for (const face of [SANTA_FACES.BJK, SANTA_FACES.SJK]) {
      expect(face.startsWith('<svg')).toBe(true);
      expect(face).toContain('viewBox="-120 -168 240 336"');
      expect(face.endsWith('</svg>')).toBe(true);
    }
    expect(SANTA_FACES.BJK).not.toBe(SANTA_FACES.SJK);
  });
});
