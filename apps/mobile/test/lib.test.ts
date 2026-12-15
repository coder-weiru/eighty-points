import { describe, expect, it } from 'vitest';
import { viewFor, initialGame, apply, decide, type GameState, type Seat } from '@eighty-points/engine';
import { CLOSE, type ServerMessage } from '@eighty-points/protocol';
import { cardLabel, sortHand } from '../src/lib/cards';
import { controlsFor, resultHeadline } from '../src/lib/controls';
import { declareOptions } from '../src/lib/declare';
import { positionOf } from '../src/lib/seats';
import { BACKOFF_MS, TableConnection, type SocketLike } from '../src/lib/connection';

const id = (s: string) => (s.endsWith("'") ? `${s.slice(0, -1)}-1` : `${s}-0`);
const ids = (...s: string[]) => s.map(id);

describe('sortHand', () => {
  it('groups by suit and puts the King family on the right, jokers last', () => {
    const hand = ids('BJK', 'H5', 'S9', 'D2', 'SA', 'H2', 'SJK', 'C3', 'S2');
    // Level 2, King suit spades.
    expect(sortHand(hand, 2, 'S')).toEqual(ids('H5', 'C3', 'S9', 'SA', 'H2', 'D2', 'S2', 'SJK', 'BJK'));
  });

  it('sorts by printed suit while the King suit is unknown', () => {
    expect(sortHand(ids('H2', 'S3', 'BJK', 'H9'), null, null)).toEqual(ids('S3', 'H2', 'H9', 'BJK'));
  });

  it('labels cards for screen readers', () => {
    expect(cardLabel(id('HA'), 2, 'S')).toBe('Ace of hearts');
    expect(cardLabel(id('SA'), 2, 'S')).toBe('Ace of spades, King card');
    expect(cardLabel(id('BJK'), 2, 'S')).toBe('Big joker, King card');
  });
});

describe('positionOf', () => {
  it('puts me at the bottom and the next seat (counter-clockwise) on my right', () => {
    expect([0, 1, 2, 3].map((s) => positionOf(s as Seat, 1))).toEqual(['left', 'bottom', 'right', 'top']);
  });
});

describe('declareOptions', () => {
  it('offers singles and pairs of the level rank, one per suit', () => {
    expect(declareOptions(ids('H2', "H2'", 'S2', 'S3'), 2, false)).toEqual([ids('H2', "H2'"), ids('H2'), ids('S2')]);
  });
  it('offers only pairs when overturning', () => {
    expect(declareOptions(ids('H2', "H2'", 'S2'), 2, true)).toEqual([ids('H2', "H2'")]);
  });
});

describe('controlsFor', () => {
  const names = (s: Seat) => ['Ann', 'Bo', 'Cy', 'Di'][s]!;
  function started(): GameState {
    const d = decide(initialGame(), { type: 'startHand', seed: '00112233445566778899aabbccddeeff' });
    if (!d.ok) throw new Error();
    return d.events.reduce(apply, initialGame());
  }

  it('shows the draw progress and declare options for level cards in hand', () => {
    let s = started();
    s = { ...s, hand: { ...s.hand!, level: 2, hands: [ids('H2'), [], [], []] as never } };
    const c = controlsFor(viewFor(s, 0), 0, names);
    expect(c.status).toBe('You can call! Tap Declare. (0/100)');
    expect(c.declare).toEqual([ids('H2')]);
  });

  it('asks the declarer to strengthen with the identical card', () => {
    let s = started();
    s = {
      ...s,
      hand: {
        ...s.hand!, level: 2, hands: [ids('H2', "H2'"), ids('D2', "D2'"), [], []] as never,
        declaration: { seat: 0, cardIds: ids('H2'), locked: false },
        pendingOverturn: { seat: 1, cardIds: ids('D2', "D2'") },
      },
    };
    const mine = controlsFor(viewFor(s, 0), 0, names);
    expect(mine.strengthenPrompt).toBe(true);
    expect(mine.strengthenWith).toBe(id("H2'"));
    expect(mine.status).toBe('Bo wants to overturn your call.');
    expect(controlsFor(viewFor(s, 2), 2, names).status).toBe('Waiting for Ann to answer an overturn.');
  });
});

describe('TableConnection', () => {
  class FakeSocket implements SocketLike {
    sent: string[] = [];
    onopen: (() => void) | null = null;
    onmessage: ((e: { data: unknown }) => void) | null = null;
    onclose: ((e: { code: number; reason: string }) => void) | null = null;
    send(d: string) { this.sent.push(d); }
    close() {}
    receive(m: ServerMessage) { this.onmessage?.({ data: JSON.stringify(m) }); }
  }

  function setup() {
    const sockets: FakeSocket[] = [];
    const timers: { fn: () => void; ms: number }[] = [];
    const statuses: string[] = [];
    const messages: ServerMessage[] = [];
    const c = new TableConnection({
      url: 'ws://x', token: 'tok-0123456789abcdef', name: 'Ann',
      open: () => { const s = new FakeSocket(); sockets.push(s); return s; },
      onMessage: (m) => messages.push(m),
      onStatus: (s) => statuses.push(s),
      setTimeout: (fn, ms) => { timers.push({ fn, ms }); return timers.length; },
      clearTimeout: () => {},
    });
    return { c, sockets, timers, statuses, messages };
  }

  it('says hello on open and sends moves with request ids once seated', () => {
    const { c, sockets, statuses } = setup();
    c.start();
    sockets[0]!.onopen!();
    expect(JSON.parse(sockets[0]!.sent[0]!)).toEqual({ t: 'hello', v: 1, token: 'tok-0123456789abcdef', name: 'Ann' });
    expect(c.send({ t: 'pass' })).toBeNull();
    sockets[0]!.receive({ t: 'welcome', seat: 0, isCreator: true, v: 1 });
    expect(statuses.at(-1)).toBe('open');
    expect(c.send({ t: 'pass' })).toBe('1');
    expect(JSON.parse(sockets[0]!.sent[1]!)).toEqual({ t: 'pass', rid: '1' });
  });

  it('reconnects with growing delays and stops on fatal codes', () => {
    const { c, sockets, timers, statuses } = setup();
    c.start();
    sockets[0]!.onclose!({ code: 1006, reason: '' });
    expect(timers[0]!.ms).toBe(BACKOFF_MS[0]);
    timers[0]!.fn();
    sockets[1]!.onclose!({ code: 1006, reason: '' });
    expect(timers[1]!.ms).toBe(BACKOFF_MS[1]);
    timers[1]!.fn();
    sockets[2]!.onclose!({ code: CLOSE.REPLACED, reason: 'Opened somewhere else' });
    expect(timers).toHaveLength(2);
    expect(statuses.at(-1)).toBe('stopped');
  });
});

describe('resultHeadline', () => {
  const r = (hostTeam: 0 | 1, hostTeamKeeps: boolean) => ({ reason: 'played', hostTeam, hostTeamKeeps }) as never;
  it('says who holds the table from my side', () => {
    expect(resultHeadline(r(0, true), 0)).toBe('Your team keeps the table');
    expect(resultHeadline(r(0, false), 2)).toBe('The other team takes the table');
    expect(resultHeadline(r(1, true), 0)).toBe('The other team keeps the table');
    expect(resultHeadline(r(1, false), 0)).toBe('Your team takes the table');
  });
});
