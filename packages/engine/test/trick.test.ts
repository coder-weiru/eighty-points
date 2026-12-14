import { describe, expect, it } from 'vitest';
import { trickWinner, type HandContext } from '../src/index.js';
import { c } from './helpers.js';

const ctx: HandContext = { level: 2, kingSuit: 'S' };
const win = (...plays: string[][]) => trickWinner(plays.map((p) => c(...p)), ctx);

describe('Trick winner (SPEC: Who wins a trick)', () => {
  it('higher card of the led suit wins', () => {
    expect(win(['H9'], ['HK'], ['H3'], ['HQ'])).toBe(1);
  });

  it('a King card beats any plain card', () => {
    expect(win(['HA'], ['S3'], ['HK'], ['D9'])).toBe(1);
  });

  it('a higher King card beats an earlier King card', () => {
    expect(win(['HA'], ['S3'], ['H2'], ['BJK'])).toBe(3);
  });

  it('King level card beats other level cards', () => {
    expect(win(['S9'], ['H2'], ['S2'], ['D2'])).toBe(2);
  });

  it('the earlier of two equal cards wins', () => {
    expect(win(['H9'], ['HA'], ["HA'"], ['H3'])).toBe(1);
    expect(win(['S9'], ['H2'], ['D2'], ['C2'])).toBe(1);
  });

  it('off-suit discards never win', () => {
    expect(win(['H3'], ['DA'], ['CA'], ['H4'])).toBe(3);
  });

  it('a pair is only beaten by a higher pair of the same suit or a King pair', () => {
    expect(win(['H4', "H4'"], ['HA', 'HK'], ['H9', "H9'"], ['S3', 'S4'])).toBe(2);
    expect(win(['H4', "H4'"], ['S3', "S3'"], ['H9', "H9'"], ['DA', 'DK'])).toBe(1);
  });

  it('consecutive pairs beat non-consecutive pairs: 2-2-3-3 over 8-8-10-10', () => {
    const at5: HandContext = { level: 5, kingSuit: 'S' };
    const plays = [c('H2', "H2'", 'H3', "H3'"), c('H8', "H8'", 'H10', "H10'"), c('H4', 'H6', 'H7', 'H9'), c('D4', 'D6', 'D7', 'D9')];
    expect(trickWinner(plays, at5)).toBe(0);
  });

  it('King consecutive pairs beat plain consecutive pairs', () => {
    const at9: HandContext = { level: 9, kingSuit: 'S' };
    const plays = [c('H2', "H2'", 'H3', "H3'"), c('S4', "S4'", 'S5', "S5'"), c('H4', 'H5', 'H6', 'H7'), c('D4', 'D5', 'D6', 'D7')];
    expect(trickWinner(plays, at9)).toBe(1);
  });
});
