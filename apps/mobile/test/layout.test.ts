import { describe, expect, it } from 'vitest';
import { gameLayout } from '../src/lib/layout';
import { handLayout } from '../src/lib/hand';

describe('Game layout', () => {
  it('keeps a phone held upright as it was', () => {
    const l = gameLayout(390, 844);
    expect(l.landscape).toBe(false);
    expect(l.handScale).toBe(1);
    expect(l.tableMax).toBe(290);
  });
  it('puts the table beside bigger cards when a phone is turned on its side', () => {
    const l = gameLayout(844, 390);
    expect(l.landscape).toBe(true);
    expect(l.handScale).toBeGreaterThan(1.1);
    expect(l.tableColumn).toBeLessThan(844 / 2);
  });
  it('gives tablets bigger cards both ways', () => {
    expect(gameLayout(820, 1180).handScale).toBeGreaterThan(1.5);
    expect(gameLayout(1180, 820).handScale).toBeGreaterThan(1.5);
  });
  it('scales the hand fan with the cards', () => {
    const a = handLayout(10, 600, 1);
    const b = handLayout(10, 600, 1.5);
    expect(b.rowHeight).toBeGreaterThan(a.rowHeight);
    expect(b.rows[0]!.width).toBeGreaterThan(a.rows[0]!.width);
  });
});
