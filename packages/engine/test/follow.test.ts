import { describe, expect, it } from 'vitest';
import { classify, validateFollow, type HandContext } from '../src/index.js';
import { c } from './helpers.js';

const ctx: HandContext = { level: 2, kingSuit: 'S' };
const lead = (...ids: string[]) => classify(c(...ids), ctx)!;
const code = (r: ReturnType<typeof validateFollow>) => (r.ok ? 'OK' : r.code);

describe('Following rules (SPEC: Following rules)', () => {
  it('must follow the led suit', () => {
    const hand = c('H9', 'D9');
    expect(code(validateFollow(hand, lead('HA'), c('D9'), ctx))).toBe('MUST_FOLLOW');
    expect(code(validateFollow(hand, lead('HA'), c('H9'), ctx))).toBe('OK');
  });

  it('lets a player out of the suit play King cards or discard', () => {
    const hand = c('S9', 'D9');
    expect(code(validateFollow(hand, lead('HA'), c('S9'), ctx))).toBe('OK');
    expect(code(validateFollow(hand, lead('HA'), c('D9'), ctx))).toBe('OK');
  });

  it('treats jokers and level cards as King cards when King cards are led', () => {
    const hand = c('BJK', 'H9');
    expect(code(validateFollow(hand, lead('S9'), c('H9'), ctx))).toBe('MUST_FOLLOW');
    expect(code(validateFollow(hand, lead('S9'), c('BJK'), ctx))).toBe('OK');
  });

  it('must play a pair on a pair lead when holding one', () => {
    const hand = c('H9', "H9'", 'H5', 'H6');
    expect(code(validateFollow(hand, lead('H4', "H4'"), c('H5', 'H6'), ctx))).toBe('MUST_PLAY_PAIR');
    expect(code(validateFollow(hand, lead('H4', "H4'"), c('H9', "H9'"), ctx))).toBe('OK');
  });

  it('must play two cards of the suit without a pair, then anything when the suit runs out', () => {
    const hand = c('H5', 'D7', 'D8');
    expect(code(validateFollow(hand, lead('H4', "H4'"), c('D7', 'D8'), ctx))).toBe('MUST_FOLLOW');
    expect(code(validateFollow(hand, lead('H4', "H4'"), c('H5', 'D7'), ctx))).toBe('OK');
  });

  it('must play consecutive pairs on a consecutive-pairs lead when holding them', () => {
    const hand = c('H7', "H7'", 'H8', "H8'", 'HJ', "HJ'", 'HK', "HK'");
    const l = lead('H3', "H3'", 'H4', "H4'");
    expect(code(validateFollow(hand, l, c('H7', "H7'", 'HJ', "HJ'"), ctx))).toBe('MUST_PLAY_RUN');
    expect(code(validateFollow(hand, l, c('H7', "H7'", 'H8', "H8'"), ctx))).toBe('OK');
  });

  it('accepts any pairs on a consecutive-pairs lead without a run', () => {
    const hand = c('H7', "H7'", 'HJ', "HJ'", 'H5');
    expect(code(validateFollow(hand, lead('H3', "H3'", 'H4', "H4'"), c('H7', "H7'", 'HJ', "HJ'"), ctx))).toBe('OK');
  });

  it('checks the card count and that cards are in hand', () => {
    expect(code(validateFollow(c('H9', 'H8'), lead('HA'), c('H9', 'H8'), ctx))).toBe('WRONG_COUNT');
    expect(code(validateFollow(c('H9'), lead('HA'), c('H8'), ctx))).toBe('NOT_IN_HAND');
  });
});
