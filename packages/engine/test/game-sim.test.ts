import { describe, expect, it } from 'vitest';
import { initialGame, parseCard, pointsIn, replay, type Event, type GameState } from '../src/index.js';
import { act, botHand, seedOf } from './game-helpers.js';

describe('Simulated games (ADR 0013)', () => {
  it('plays 300 hands with bots: every hand finishes, all 200 points are accounted for, replay matches', () => {
    let s: GameState = initialGame();
    const log: Event[] = [];
    let hands = 0;
    for (let n = 1; n <= 300 && s.phase !== 'over'; n++) {
      const started = act(s, { type: 'startHand', seed: seedOf(n) });
      log.push(...started.events);
      const r = botHand(started.state);
      log.push(...r.events);
      s = r.state;
      expect(s.phase === 'scored' || s.phase === 'over').toBe(true);

      const tricks = r.events.filter((e): e is Extract<Event, { type: 'TrickWon' }> => e.type === 'TrickWon');
      expect(tricks.length).toBeGreaterThan(0); // leads of pairs make fewer than 25 tricks
      const trickPoints = tricks.reduce((sum, e) => sum + e.points, 0);
      expect(trickPoints + pointsIn(s.lastResult!.buried.map(parseCard))).toBe(200);
      expect(s.hand!.hands.every((h) => h.length === 0)).toBe(true);
      // The medal tally: every scored hand gives one side a win.
      hands++;
      const r0 = s.lastResult!;
      expect(s.handsWon![0] + s.handsWon![1]).toBe(hands);
      if (r0.hostTeamKeeps) expect(s.handsWon![r0.hostTeam]).toBeGreaterThan(0);
    }
    expect(replay(log)).toEqual(s);
  });
});
