import { describe, expect, it } from 'vitest';
import { viewFor } from '../src/index.js';
import { act, handWith, ids, refused } from './game-helpers.js';

describe('Playing tricks (SPEC: Playing tricks, Following rules)', () => {
  it('enforces turn order and following', () => {
    const s = handWith({ hands: [ids('H9', 'HK'), ids('H3', 'D9'), ids('H4'), ids('H5')] });
    expect(refused(s, { type: 'play', seat: 1, cardIds: ids('H3') })).toBe('NOT_YOUR_TURN');
    const s1 = act(s, { type: 'play', seat: 0, cardIds: ids('H9') }).state;
    expect(refused(s1, { type: 'play', seat: 1, cardIds: ids('D9') })).toBe('MUST_FOLLOW');
  });

  it('gives the trick and its points to the winner, who leads next', () => {
    let s = handWith({ hands: [ids('H9', 'C3'), ids('HK', 'C4'), ids('H10', 'C5'), ids('H5', 'C6')] });
    s = act(s, { type: 'play', seat: 0, cardIds: ids('H9') }).state;
    s = act(s, { type: 'play', seat: 1, cardIds: ids('HK') }).state;
    s = act(s, { type: 'play', seat: 2, cardIds: ids('H10') }).state;
    s = act(s, { type: 'play', seat: 3, cardIds: ids('H5') }).state;
    expect(s.hand!.turn).toBe(1);
    expect(s.hand!.opponentsPoints).toBe(25); // seat 1 is an opponent of host seat 0
  });
});

describe('Throws (SPEC: Throws)', () => {
  it('accepts a throw nobody can beat', () => {
    const s = handWith({ hands: [ids('HA', 'HK', "HK'"), ids('H3', 'H4', 'H6'), ids('H7', 'H8', 'H9'), ids('D3', 'D4', 'D6')] });
    const r = act(s, { type: 'play', seat: 0, cardIds: ids('HA', 'HK', "HK'") });
    expect(r.events.map((e) => e.type)).toEqual(['CardsPlayed']);
  });

  it('forces the smallest failing part and records a warning', () => {
    const s = handWith({ hands: [ids('HK', 'HQ', "HQ'"), ids("HA", 'H4', 'H6'), ids('H7', 'H8', 'H9'), ids('D3', 'D4', 'D6')] });
    const r = act(s, { type: 'play', seat: 0, cardIds: ids('HK', 'HQ', "HQ'") });
    expect(r.events.map((e) => e.type)).toEqual(['ThrowFailed', 'WarningIssued', 'CardsPlayed']);
    expect(r.events[2]).toMatchObject({ cardIds: ids('HK') });
    expect(r.state.hand!.warnings).toEqual([1, 0]);
  });

  it('plays the lower failing pair first when two pairs fail', () => {
    const s = handWith({ hands: [ids('H9', "H9'", 'HJ', "HJ'"), ids('HA', "HA'", 'H4'), ids('H7', 'H8', 'H3'), ids('D3', 'D4', 'D6')] });
    const r = act(s, { type: 'play', seat: 0, cardIds: ids('H9', "H9'", 'HJ', "HJ'") });
    expect(r.events[2]).toMatchObject({ type: 'CardsPlayed', cardIds: ids('H9', "H9'") });
  });

  it('lets the other team forgive or claim a warning loss', () => {
    const s = handWith(
      { hands: [ids('HK', 'HQ', "HQ'", 'C3'), ids('HA', 'H4', 'H6', 'C4'), ids('H7', 'H8', 'H9', 'C5'), ids('D3', 'D4', 'D6', 'C6')] },
      { warningLimit: 0 },
    );
    const pending = act(s, { type: 'play', seat: 0, cardIds: ids('HK', 'HQ', "HQ'") }).state;
    expect(pending.hand!.phase).toBe('warningDecision');
    expect(refused(pending, { type: 'forgive', seat: 2 })).toBe('NOT_YOU');
    expect(act(pending, { type: 'forgive', seat: 1 }).state.hand!.phase).toBe('playing');
    const claimed = act(pending, { type: 'claim', seat: 1 }).state;
    expect(claimed.phase).toBe('scored');
    expect(claimed.lastResult).toMatchObject({ reason: 'warning', opponentsPoints: 80, hostTeamKeeps: false, nextHost: 1 });
  });
});

describe('Seat views', () => {
  it('never shows another seat\'s cards', () => {
    const s = handWith({ hands: [ids('H9'), ids('HK'), ids('H10'), ids('H5')] });
    const v = JSON.stringify(viewFor(s, 0));
    expect(v).toContain(ids('H9')[0]);
    for (const other of ['HK', 'H10', 'H5']) expect(v).not.toContain(`"${ids(other)[0]}"`);
    expect(v).not.toContain(s.hand!.seed);
  });

  it('prompts the seat whose turn it is', () => {
    const s = handWith({ hands: [ids('H9'), ids('HK'), ids('H10'), ids('H5')] });
    expect(viewFor(s, 0).prompt).toBe('play');
    expect(viewFor(s, 1).prompt).toBeUndefined();
  });
});
