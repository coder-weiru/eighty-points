import { describe, expect, it } from 'vitest';
import { classify, isThrow, shapeOf, type HandContext } from '../src/index.js';
import { c } from './helpers.js';

const at = (level: HandContext['level'], kingSuit: HandContext['kingSuit'] = 'S'): HandContext => ({ level, kingSuit });

describe('Pairs and consecutive pairs (SPEC: Consecutive pairs)', () => {
  it('recognises a pair only for two copies of one face', () => {
    expect(shapeOf(classify(c('H9', "H9'"), at(2))!)).toBe('pair:1');
    expect(shapeOf(classify(c('H9', 'H8'), at(2))!)).toBe('single:0,single:0');
  });

  it('connects 2-2-3-3 when neither is the level', () => {
    expect(shapeOf(classify(c('H2', "H2'", 'H3', "H3'"), at(9))!)).toBe('tractor:2');
  });

  it('closes the gap of the level rank: 4-4-6-6 when playing 5', () => {
    expect(shapeOf(classify(c('H4', "H4'", 'H6', "H6'"), at(5))!)).toBe('tractor:2');
  });

  it('connects K-K-A-A', () => {
    expect(shapeOf(classify(c('HK', "HK'", 'HA', "HA'"), at(5))!)).toBe('tractor:2');
  });

  it('never wraps: A-A-2-2 is two pairs', () => {
    expect(shapeOf(classify(c('HA', "HA'", 'H2', "H2'"), at(9))!)).toBe('pair:1,pair:1');
  });

  it('never joins level pairs, even the King level pair with King-suit A-A', () => {
    expect(shapeOf(classify(c('SA', "SA'", 'S2', "S2'"), at(2))!)).toBe('pair:1,pair:1');
    expect(shapeOf(classify(c('SA', "SA'", 'H2', "H2'"), at(2))!)).toBe('pair:1,pair:1');
  });

  it('never joins jokers', () => {
    expect(shapeOf(classify(c('SJK', "SJK'", 'BJK', "BJK'"), at(2))!)).toBe('pair:1,pair:1');
  });

  it('rejects a play mixing effective suits', () => {
    expect(classify(c('H9', 'D9'), at(2))).toBeNull();
  });

  it('decomposes a throw with the longest run first', () => {
    const play = classify(c('HA', 'HK', "HK'", 'H7', "H7'", 'H8', "H8'"), at(2))!;
    expect(isThrow(play)).toBe(true);
    expect(shapeOf(play)).toBe('tractor:2,pair:1,single:0');
  });
});
