import { describe, expect, it } from 'vitest';
import type { CardId } from '@eighty-points/engine';
import { announcement } from '../src/lib/announce';

const c = (...ids: string[]) => ids as CardId[];

describe('announcements', () => {
  it('calls a single, a pair, an overturn and a strengthen', () => {
    const none = { declaration: null, pendingOverturn: null };
    const single = { declaration: { seat: 1 as const, cardIds: c('H2-0'), locked: false }, pendingOverturn: null };
    expect(announcement(none, single)).toEqual({ seat: 1, text: 'I call hearts!' });
    expect(announcement(none, { declaration: { seat: 2, cardIds: c('S2-0', 'S2-1'), locked: true }, pendingOverturn: null })?.text).toBe('A pair of spades!');
    const over = { declaration: { seat: 3 as const, cardIds: c('D2-0', 'D2-1'), locked: true }, pendingOverturn: null };
    expect(announcement(single, over)).toEqual({ seat: 3, text: 'Overturn! A pair of diamonds!' });
    const strong = { declaration: { seat: 1 as const, cardIds: c('H2-0', 'H2-1'), locked: true }, pendingOverturn: null };
    expect(announcement(single, strong)?.text).toBe('Strengthen! hearts stay!');
    expect(announcement(single, single)).toBeNull();
  });

  it('announces a waiting overturn once, not again when it stands', () => {
    const single = { declaration: { seat: 1 as const, cardIds: c('H2-0'), locked: false }, pendingOverturn: null };
    const pending = { ...single, pendingOverturn: { seat: 3 as const, cardIds: c('D2-0', 'D2-1') } };
    expect(announcement(single, pending)?.seat).toBe(3);
    const stood = { declaration: { seat: 3 as const, cardIds: c('D2-0', 'D2-1'), locked: true }, pendingOverturn: null };
    expect(announcement(pending, stood)).toBeNull();
  });
});

describe('nudges', () => {
  it('teases the slow player by name, with Christmas lines in the Christmas theme of any world', async () => {
    const { nudgeLine } = await import('../src/lib/announce');
    expect(nudgeLine('Wei', 0, 'classic')).toBe('Wei, the fireflies have finished their dance. Your turn!');
    expect(nudgeLine('Wei', 0, 'classic', true)).toContain('Santa');
    expect(nudgeLine('Wei', 0, 'threekingdoms', true, 'Zhang Fei')).toContain('Santa');
    expect(nudgeLine('Wei', 0, 'threekingdoms', false, 'Zhang Fei')).toBe('Zhang Fei grows impatient! Play your card, Wei!');
    const lines = new Set(Array.from({ length: 9 }, (_, i) => nudgeLine('Wei', i, 'classic', true)));
    expect(lines.size).toBe(9);
    for (const l of lines) expect(l).toContain('Wei');
  });

  it('gives every world its own lines, all in Chinese too', async () => {
    const { nudgeLine } = await import('../src/lib/announce');
    const { translate } = await import('../src/lib/i18n');
    const { WORLDS } = await import('../src/lib/themes');
    const firsts = new Set<string>();
    for (const w of WORLDS) {
      firsts.add(nudgeLine('Wei', 0, w.id, false, 'Speaker'));
      for (let i = 0; i < 6; i++) {
        const line = nudgeLine('Wei', i, w.id, false, 'Speaker');
        expect(translate('zh', line), `${w.id}: ${line}`).not.toBe(line);
      }
    }
    expect(firsts.size).toBe(WORLDS.length);
  });
});
