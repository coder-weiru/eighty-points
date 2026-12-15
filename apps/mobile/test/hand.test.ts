import { describe, expect, it } from 'vitest';
import { cardAt, handLayout, isSwipeUp } from '../src/lib/hand';

describe('hand fan', () => {
  it('finds the card under the finger in one row', () => {
    const g = handLayout(10, 360);
    const row = g.rows[0]!;
    expect(cardAt(g, row.left + 2, 40)).toBe(0);
    expect(cardAt(g, row.left + row.step * 3 + 1, 40)).toBe(3);
    expect(cardAt(g, row.left + row.width - 2, 40)).toBe(9);
    expect(cardAt(g, row.left - 40, 40)).toBeNull();
    expect(cardAt(g, row.left + 2, -20)).toBeNull();
  });

  it('uses two rows above 18 cards and maps the lower row after the upper one', () => {
    const g = handLayout(25, 360);
    expect(g.rows.map((r) => r.cards.length)).toEqual([13, 12]);
    const low = g.rows[1]!;
    expect(cardAt(g, low.left + 1, low.top + 40)).toBe(13);
    expect(cardAt(g, g.rows[0]!.left + 1, 30)).toBe(0);
  });

  it('tells a flick up from a sideways slide', () => {
    expect(isSwipeUp(5, -80)).toBe(true);
    expect(isSwipeUp(90, -60)).toBe(false);
    expect(isSwipeUp(0, -20)).toBe(false);
  });
});
