import { describe, expect, it } from 'vitest';
import { initialGame, type Event, type GameState, type Seat } from '../src/index.js';
import { act, botHand, seedOf } from './game-helpers.js';

/** Plays a chain of hands with smart bots in seats 0 and 2 and the old basic bots in 1 and 3. */
function match(hands: number) {
  let s: GameState = initialGame();
  const won = { host: [0, 0], defend: [0, 0] }; // [smart, basic] wins in each role
  const played = { host: [0, 0] };
  let declared = [0, 0];
  for (let n = 1; n <= hands; n++) {
    if (s.phase === 'over') s = initialGame();
    const started = act(s, { type: 'startHand', seed: seedOf(n + 5000) });
    const r = botHand(started.state, (seat: Seat) => ({ basic: seat % 2 === 1 }));
    s = r.state;
    for (const e of r.events as Event[]) if (e.type === 'Declared' || e.type === 'Overturned') declared[e.seat % 2]!++;
    const res = s.lastResult!;
    const host = res.hostTeam;
    played.host[host]!++;
    if (res.hostTeamKeeps) won.host[host]!++;
    else won.defend[1 - host]!++;
  }
  return { won, played, declared };
}

describe('Smart bots', () => {
  it('beat the basic bots, both as host and as defenders', () => {
    const { won, played, declared } = match(200);
    const hostRate = (t: number) => won.host[t]! / Math.max(1, played.host[t]!);
    const defendRate = (t: number) => won.defend[t]! / Math.max(1, played.host[1 - t]!);
    (globalThis as { console?: { log: (...a: unknown[]) => void } }).console?.log('host win rate smart/basic', hostRate(0).toFixed(2), hostRate(1).toFixed(2),
      '| defend win rate smart/basic', defendRate(0).toFixed(2), defendRate(1).toFixed(2), '| declarations', declared);
    expect(hostRate(0)).toBeGreaterThan(hostRate(1));
    expect(defendRate(0)).toBeGreaterThan(defendRate(1));
    expect(declared[0]).toBeGreaterThan(0);
    expect(declared[1]).toBe(0);
  });
});
