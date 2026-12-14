import { describe, expect, it } from 'vitest';
import { advance, bottomMultiplier, classify, dragTo, opponentsTotal, outcome, type HandContext, type Rank } from '../src/index.js';
import { c } from './helpers.js';

const ctx: HandContext = { level: 2, kingSuit: 'S' };
const play = (...ids: string[]) => classify(c(...ids), ctx)!;

describe('Level table (SPEC: Scoring a hand and moving levels)', () => {
  it.each([
    [0, true, 3], [5, true, 2], [35, true, 2], [40, true, 1], [75, true, 1],
    [80, false, 0], [115, false, 0], [120, false, 1], [155, false, 1], [160, false, 2], [240, false, 2],
  ])('%i points -> host keeps %s, %i steps', (pts, keeps, steps) => {
    expect(outcome(pts)).toEqual({ hostTeamKeeps: keeps, steps });
  });
});

describe('The bottom (SPEC: The bottom, Pair doubling)', () => {
  it('multiplies x2 for a single, x4 for a pair, x8 for consecutive pairs (the cap)', () => {
    const at9: HandContext = { level: 9, kingSuit: 'S' };
    expect(bottomMultiplier(play('HA'))).toBe(2);
    expect(bottomMultiplier(play('HA', "HA'"))).toBe(4);
    expect(bottomMultiplier(classify(c('H3', "H3'", 'H4', "H4'"), at9)!)).toBe(8);
    expect(bottomMultiplier(classify(c('H3', "H3'", 'H4', "H4'", 'H5', "H5'"), at9)!)).toBe(8);
  });

  it('adds the bottom only when the opponents win the last trick', () => {
    const bottom = c('H10', 'HK', 'H3', 'H4', 'H6', 'H7', 'H8', 'H9'); // 20 points
    const base = { trickPoints: 50, bottom, lastTrickWinningPlay: play('HA') };
    expect(opponentsTotal({ ...base, opponentsWonLastTrick: false })).toBe(50);
    expect(opponentsTotal({ ...base, opponentsWonLastTrick: true })).toBe(90);
    expect(opponentsTotal({ ...base, opponentsWonLastTrick: true, lastTrickWinningPlay: play('HA', "HA'") })).toBe(130);
  });
});

describe('Must-play levels and winning (SPEC: Must-play levels, Winning the game)', () => {
  const none = new Set<Rank>();
  it('stops a jump on an unplayed must-play level: 3 +3 goes to 5', () => {
    expect(advance(3, 3, none)).toEqual({ level: 5, wonGame: false });
  });
  it('lets a jump pass a must-play level already played', () => {
    expect(advance(3, 3, new Set<Rank>([5]))).toEqual({ level: 6, wonGame: false });
  });
  it('stops at A for a team that has not played A', () => {
    expect(advance(13, 2, new Set<Rank>([5, 10, 11, 13]))).toEqual({ level: 14, wonGame: false });
  });
  it('wins the game when moving up from A', () => {
    expect(advance(14, 1, new Set<Rank>([14]))).toEqual({ level: 14, wonGame: true });
  });
});

describe('Dragging (SPEC: Dragging)', () => {
  const base = { firstTimeAtLevel: true, opponentsWonHand: true, opponentsWonLastTrick: true, kingSuit: 'S' as const };
  const atJ: HandContext = { level: 11, kingSuit: 'S' };
  it('drags J to 2 when the King-suit J wins the last trick', () => {
    expect(dragTo({ ...base, hostLevel: 11, lastTrickWinningPlay: classify(c('SJ'), atJ)! })).toBe(2);
  });
  it('does not drag when the last trick is won with a joker', () => {
    expect(dragTo({ ...base, hostLevel: 11, lastTrickWinningPlay: classify(c('BJK'), atJ)! })).toBeNull();
  });
  it('drags A to J with the King-suit A', () => {
    const atA: HandContext = { level: 14, kingSuit: 'S' };
    expect(dragTo({ ...base, hostLevel: 14, lastTrickWinningPlay: classify(c('SA'), atA)! })).toBe(11);
  });
  it('does not drag with another suit\'s level card, or after the first time', () => {
    expect(dragTo({ ...base, hostLevel: 11, lastTrickWinningPlay: classify(c('HJ'), atJ)! })).toBeNull();
    expect(dragTo({ ...base, hostLevel: 11, firstTimeAtLevel: false, lastTrickWinningPlay: classify(c('SJ'), atJ)! })).toBeNull();
  });
});
