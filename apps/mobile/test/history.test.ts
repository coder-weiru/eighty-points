import { describe, expect, it } from 'vitest';
import { apply, botAction, decide, initialGame, SEATS, type Event, type GameState } from '@eighty-points/engine';
import { historyEvent, type TableHistory } from '@eighty-points/protocol';
import { exportJson, handsFrom, runningPoints } from '../src/lib/history';

/** Plays one whole hand with bots in every seat and returns the engine's events. */
function playOneHand(): Event[] {
  let s: GameState = initialGame();
  const log: Event[] = [];
  const run = (action: Parameters<typeof decide>[1]) => {
    const d = decide(s, action);
    if (!d.ok) return false;
    for (const e of d.events) s = apply(s, e);
    log.push(...d.events);
    return true;
  };
  run({ type: 'startHand', seed: 'ab'.repeat(16) });
  for (let guard = 0; guard < 5000 && s.phase === 'hand'; guard++) {
    const a = SEATS.map((seat) => botAction(s, seat, { basic: true })).find(Boolean);
    if (a) run(a);
    else if (!run({ type: 'drawNext' })) break;
  }
  return log;
}

describe('history', () => {
  const events = playOneHand();

  it('rebuilds the hand trick by trick from what one seat saw', () => {
    const seen = events.map((e) => historyEvent(e, 1));
    const hands = handsFrom(seen);
    expect(hands).toHaveLength(1);
    const h = hands[0]!;
    expect(h.tricks).toHaveLength(25);
    expect(h.tricks.every((t) => t.plays.length === 4)).toBe(true);
    expect(h.kingSuit).not.toBeNull();
    expect(h.level).not.toBeNull();
    expect(runningPoints(h, 25)).toBe(h.result.opponentsPoints - (h.result.multiplier > 0 ? h.result.bottomPoints * h.result.multiplier : 0));
  });

  it('keeps other seats’ draws hidden', () => {
    const seen = events.map((e) => historyEvent(e, 1));
    for (const e of seen) if (e.type === 'CardDrawn' && e.seat !== 1) expect(e.cardIds).toBeUndefined();
  });

  it('exports names, hands and tricks', () => {
    const h: TableHistory = {
      code: 'K7QXRM', you: 1, status: 'playing',
      seats: SEATS.map((seat) => ({ seat, name: ['Ann', 'Bo', 'Cy', 'Di'][seat]!, figure: 'bear' })),
      events: events.map((e) => historyEvent(e, 1)),
    };
    const out = JSON.parse(exportJson(h));
    expect(out.format).toBe('eighty-points-history');
    expect(out.hands).toHaveLength(1);
    expect(out.hands[0].tricks).toHaveLength(25);
    expect(['Ann', 'Bo', 'Cy', 'Di']).toContain(out.hands[0].host);
  });
});
