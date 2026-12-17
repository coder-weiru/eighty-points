import { describe, expect, it } from 'vitest';
import { botAction, replay, type Action, type GameState, type Seat } from '@eighty-points/engine';
import { CLOSE } from '@eighty-points/protocol';
import { BOT_BURY_DELAY_MS, DRAW_INTERVAL_MS, IDLE_DELETE_MS, RETENTION_MS, Room } from '../src/room.js';
import { newCode, CODE_PATTERN } from '../src/codes.js';
import { FakeHost, fullTable, runDraw, send, token } from './fakes.js';

function toMessage(a: Action): object {
  const { type, ...rest } = a as Action & { seat?: Seat };
  delete (rest as { seat?: Seat }).seat;
  return { t: type, ...rest };
}

/** Plays the current hand to the end, sending each bot move through its own socket. */
async function playHandWithBots(ctx: Awaited<ReturnType<typeof fullTable>>) {
  const { host, room, conns } = ctx;
  for (let guard = 0; guard < 3000; guard++) {
    runDraw(host, room);
    const s = room.gameState!;
    if (s.phase !== 'hand') return;
    const seat = ([0, 1, 2, 3] as Seat[]).find((x) => botAction(s, x));
    if (seat === undefined) throw new Error(`Stuck in ${s.hand!.phase}`);
    host.clock += 200; // players act at human speed, under the rate limit
    await send(room, conns[seat]!, toMessage(botAction(s, seat)!));
    const err = conns[seat]!.inbox.at(-1);
    if (err?.t === 'error') throw new Error(`${err.code} ${err.message}`);
  }
  throw new Error('Hand did not finish');
}

describe('Joining a table', () => {
  it('seats four players in order, then refuses a fifth', async () => {
    const { host, room, conns } = await fullTable();
    expect(conns.map((c) => c.last('welcome')!.seat)).toEqual([0, 1, 2, 3]);
    expect(conns[0]!.last('welcome')!.isCreator).toBe(true);
    expect(conns[0]!.last('view')!.table.seats.map((s) => s.name)).toEqual(['Ann', 'Bo', 'Cy', 'Di']);
    const fifth = host.open();
    await send(room, fifth, { t: 'hello', v: 1, token: token(9), name: 'Eve' });
    expect(fifth.last('error')!.code).toBe('TABLE_FULL');
    expect(fifth.closed).not.toBeNull();
  });

  it('requires hello first and the current protocol version', async () => {
    const host = new FakeHost();
    const room = new Room(host);
    await room.init('K7QXRM', 'Ann', token(0));
    const a = host.open();
    await send(room, a, { t: 'start' });
    expect(a.closed?.code).toBe(CLOSE.UNAUTHORIZED);
    const b = host.open();
    await send(room, b, { t: 'hello', v: 99, token: token(0) });
    expect(b.last('error')!.code).toBe('UPGRADE_REQUIRED');
    expect(b.closed?.code).toBe(CLOSE.UPGRADE);
    const c = host.open();
    await room.onMessage(c, 'not json');
    expect(c.last('error')!.code).toBe('BAD_MESSAGE');
  });

  it('gives a returning phone its own seat back and closes the old socket', async () => {
    const { host, room, conns } = await fullTable();
    const again = host.open();
    await send(room, again, { t: 'hello', v: 1, token: token(2) });
    expect(again.last('welcome')!.seat).toBe(2);
    expect(conns[2]!.closed?.code).toBe(CLOSE.REPLACED);
  });

  it('closes a socket that floods the room', async () => {
    const { room, conns } = await fullTable();
    for (let i = 0; i < 25; i++) await send(room, conns[1]!, { t: 'pass' });
    expect(conns[1]!.closed?.code).toBe(CLOSE.RATE);
  });
});

describe('Lobby', () => {
  it('lets only the creator start, and only with four players', async () => {
    const host = new FakeHost();
    const room = new Room(host);
    await room.init('K7QXRM', 'Ann', token(0));
    const ann = host.open();
    await send(room, ann, { t: 'hello', v: 1, token: token(0) });
    await send(room, ann, { t: 'start' });
    expect(ann.last('error')!.message).toMatch(/four players/);

    const { room: full, conns } = await fullTable();
    await send(full, conns[1]!, { t: 'start' });
    expect(conns[1]!.last('error')!.code).toBe('NOT_CREATOR');
    await send(full, conns[0]!, { t: 'start' });
    expect(full.gameState!.phase).toBe('hand');
  });

  it('gives each player a different figure and lets them pick another free one', async () => {
    const { host, room, conns } = await fullTable();
    const figures = () => conns[0]!.last('view')!.table.seats.map((s) => s.figure);
    expect(figures()).toEqual(['bear', 'fox', 'frog', 'bunny']);
    host.clock += 200;
    await send(room, conns[1]!, { t: 'figure', figure: 'owl' });
    expect(figures()).toEqual(['bear', 'owl', 'frog', 'bunny']);
    host.clock += 200;
    await send(room, conns[2]!, { t: 'figure', figure: 'bear' });
    expect(conns[2]!.last('error')!.message).toMatch(/picked that figure/);
    expect(figures()[2]).toBe('frog');
  });

  it('swaps seats and keeps each socket on its player', async () => {
    const { room, conns } = await fullTable();
    await send(room, conns[0]!, { t: 'swap', a: 1, b: 2 });
    expect(conns[1]!.seat).toBe(2);
    expect(conns[2]!.seat).toBe(1);
    expect(conns[0]!.last('view')!.table.seats.map((s) => s.name)).toEqual(['Ann', 'Cy', 'Bo', 'Di']);
  });
});

describe('Playing', () => {
  it('draws on the timer and pauses the draw while a player is away', async () => {
    const ctx = await fullTable();
    const { host, room, conns } = ctx;
    await send(room, conns[0]!, { t: 'start' });
    expect(host.alarmMs).toBe(DRAW_INTERVAL_MS);
    for (let i = 0; i < 10; i++) room.alarm();
    expect(room.gameState!.hand!.drawn).toBe(10);

    host.sockets.delete(conns[3]!);
    conns[3]!.seat = null;
    room.onClose(3);
    room.alarm();
    expect(room.gameState!.hand!.drawn).toBe(10);
    expect(host.alarmMs).toBeNull();
    expect(conns[0]!.last('view')!.table.seats[3]!.connected).toBe(false);

    const back = host.open();
    await send(room, back, { t: 'hello', v: 1, token: token(3) });
    expect(host.alarmMs).toBe(DRAW_INTERVAL_MS);
  });

  it('plays a whole hand through the sockets and never shows a player another hand', async () => {
    const ctx = await fullTable();
    const { room, conns } = ctx;
    await send(room, conns[0]!, { t: 'start' });
    await playHandWithBots(ctx);
    expect(room.gameState!.phase === 'scored' || room.gameState!.phase === 'over').toBe(true);

    const state = room.gameState!;
    for (const c of conns) {
      for (const m of c.inbox) {
        if (m.t !== 'view' || !m.table.game?.table) continue;
        const json = JSON.stringify(m.table.game);
        expect(json).not.toContain('"seed"');
        expect(json).not.toContain('"deck"');
      }
    }
    // At the end, each seat's last view shows its own (empty) hand and the scored result.
    const last = conns[1]!.last('view')!;
    expect(last.table.game!.hand).toEqual(state.hand!.hands[1]);
    expect(last.table.game!.lastResult).not.toBeNull();
  });

  it('hides other hands during the draw', async () => {
    const ctx = await fullTable();
    const { host, room, conns } = ctx;
    await send(room, conns[0]!, { t: 'start' });
    runDraw(host, room);
    const h = room.gameState!.hand!;
    const view = JSON.stringify(conns[0]!.last('view')!.table.game);
    const declared = new Set(h.declaration?.cardIds ?? []);
    for (const other of [1, 2, 3] as const) {
      for (const id of h.hands[other]) if (!declared.has(id)) expect(view).not.toContain(`"${id}"`);
    }
    for (const id of h.bottom) expect((h.hostSeat !== null && h.hands[h.hostSeat].includes(id)) || !view.includes(`"${id}"`)).toBe(true);
  });

  it('starts the next hand on request', async () => {
    const ctx = await fullTable();
    const { room, conns } = ctx;
    await send(room, conns[0]!, { t: 'start' });
    await playHandWithBots(ctx);
    if (room.gameState!.phase === 'over') return;
    await send(room, conns[2]!, { t: 'nextHand' });
    expect(room.gameState!.phase).toBe('hand');
    expect(room.gameState!.hand!.number).toBe(2);
  });

  it('lays a rebel\'s cards face up and redeals only once the other three agree', async () => {
    const { host, room, conns } = await fullTable();
    await send(room, conns[0]!, { t: 'start' });
    runDraw(host, room);
    const game = (room as unknown as { game: GameState }).game;
    const plain = game.hand!.dealt.flat().filter((id) => !/^[SHDC](5|10|K)-/.test(id)).slice(0, 25);
    (room as unknown as { game: GameState }).game = { ...game, hand: { ...game.hand!, dealt: [game.hand!.dealt[0], plain, game.hand!.dealt[2], game.hand!.dealt[3]] } };
    await send(room, conns[1]!, { t: 'rebel' });
    expect(room.gameState!.phase).toBe('redealPending');
    expect(conns[3]!.last('view')!.table.game!.redealClaim).toMatchObject({ seat: 1, points: 0, cardIds: plain, agreed: [] });
    await send(room, conns[0]!, { t: 'agreeRedeal' });
    await send(room, conns[2]!, { t: 'agreeRedeal' });
    expect(room.gameState!.phase).toBe('redealPending');
    await send(room, conns[3]!, { t: 'agreeRedeal' });
    expect(room.gameState!.phase).toBe('hand');
    expect(room.gameState!.hand!.redeal).toBe(true);
  });

  it('refuses game moves while paused', async () => {
    const { room, conns } = await fullTable();
    await send(room, conns[0]!, { t: 'start' });
    await send(room, conns[0]!, { t: 'pause' });
    await send(room, conns[1]!, { t: 'rebel' });
    expect(conns[1]!.last('error')!.code).toBe('PAUSED');
    await send(room, conns[0]!, { t: 'resume' });
    expect(conns[0]!.last('view')!.table.status).toBe('playing');
  });
});

describe('Bottom', () => {
  it('gives the host the 8 bottom cards and waits for their bury before play', async () => {
    const { host, room, conns } = await fullTable();
    await send(room, conns[0]!, { t: 'start' });
    runDraw(host, room);
    for (let i = 0; i < 4 && room.gameState!.hand!.phase === 'finalCall'; i++) {
      for (const c of conns) { host.clock += 200; await send(room, c, { t: 'pass' }); }
    }
    const h = room.gameState!.hand!;
    expect(h.phase).toBe('bottom');
    const hostSeat = h.hostSeat!;
    expect(h.hands[hostSeat]).toHaveLength(33);
    const view = conns[hostSeat]!.last('view')!.table.game!;
    expect(view.prompt).toBe('bury');
    expect(view.table!.bottom).toHaveLength(8);
    // Nobody can play yet.
    host.clock += 200;
    await send(room, conns[hostSeat]!, { t: 'play', cardIds: [h.hands[hostSeat]![0]] });
    expect(room.gameState!.hand!.phase).toBe('bottom');
    host.clock += 200;
    await send(room, conns[hostSeat]!, { t: 'bury', cardIds: h.hands[hostSeat]!.slice(0, 8) });
    expect(room.gameState!.hand!.phase).toBe('playing');
    expect(room.gameState!.hand!.hands[hostSeat]).toHaveLength(25);
  });

  it('lets a bot host hold the bottom for a moment before burying', async () => {
    const host = new FakeHost();
    const room = new Room(host);
    await room.init('K7QXRM', 'Ann', token(0));
    const a = host.open();
    await send(room, a, { t: 'hello', v: 1, token: token(0) });
    await send(room, a, { t: 'addBots' });
    await send(room, a, { t: 'start' });
    for (let i = 0; i < 400 && room.gameState!.hand!.phase !== 'bottom' && room.gameState!.hand!.phase !== 'playing'; i++) {
      if (a.last('view')!.table.game!.prompt) { host.clock += 200; await send(room, a, { t: 'pass' }); }
      if (host.alarmMs !== null) { host.clock += host.alarmMs; room.alarm(); }
    }
    const h = room.gameState!.hand!;
    if (h.phase === 'bottom' && h.hostSeat !== 0) expect(host.alarmMs).toBe(BOT_BURY_DELAY_MS);
  });
});

describe('Names', () => {
  it('goes by the figure name until a player types their own', async () => {
    const host = new FakeHost();
    const room = new Room(host);
    await room.init('K7QXRM', '', token(0));
    const a = host.open();
    await send(room, a, { t: 'hello', v: 1, token: token(0) });
    const b = host.open();
    await send(room, b, { t: 'hello', v: 1, token: token(1) });
    const names = () => a.last('view')!.table.seats.map((s) => s.name);
    expect(names()).toEqual(['Bear', 'Fox', null, null]);
    host.clock += 200;
    await send(room, b, { t: 'figure', figure: 'owl' });
    expect(names()[1]).toBe('Owl');
    host.clock += 200;
    await send(room, b, { t: 'rename', name: '  Lin ' });
    expect(names()[1]).toBe('Lin');
    host.clock += 200;
    await send(room, b, { t: 'rename', name: '' });
    expect(names()[1]).toBe('Owl');
    expect(room.preview()!.names).toEqual(['Bear', 'Owl', null, null]);
  });
});

describe('History', () => {
  it('gives a seated player the finished hands only, as their seat may see them', async () => {
    const ctx = await fullTable();
    const { room, conns } = ctx;
    expect(await room.history(token(9))).toBeNull();
    await send(room, conns[0]!, { t: 'start' });
    ctx.host.clock += 200;
    const early = await room.history(token(1));
    expect(early!.events).toEqual([]);
    await playHandWithBots(ctx);
    const h = await room.history(token(1));
    expect(h!.you).toBe(1);
    expect(h!.seats.map((s) => s.name)).toEqual(['Ann', 'Bo', 'Cy', 'Di']);
    const types = h!.events.map((e) => e.type);
    expect(types[0]).toBe('HandStarted');
    expect(types).toContain('HandScored');
    expect(h!.events.filter((e) => e.type === 'CardsPlayed').length).toBe(h!.events.filter((e) => e.type === 'TrickWon').length * 4);
    expect(h!.events.filter((e) => e.type === 'TrickWon').every((e) => typeof e.points === 'number')).toBe(true);
    // Other seats' draws stay hidden.
    for (const e of h!.events) if (e.type === 'CardDrawn' && e.seat !== 1) expect(e.cardIds).toBeUndefined();
    // The next hand, once started, is not in the history.
    if (room.gameState!.phase !== 'over') {
      await send(room, conns[2]!, { t: 'nextHand' });
      const after = await room.history(token(1));
      expect(after!.events.length).toBe(h!.events.length);
    }
  });
});

describe('Retention', () => {
  it('deletes an abandoned table a year after it ended, and keeps games in progress', async () => {
    const { host, room, conns } = await fullTable();
    await send(room, conns[0]!, { t: 'start' });
    expect(host.alarmMs).toBe(DRAW_INTERVAL_MS);
    host.clock += 200;
    await send(room, conns[0]!, { t: 'abandon' });
    expect(host.alarmMs).toBe(RETENTION_MS);
    host.clock += RETENTION_MS - 1000;
    room.alarm();
    expect(host.deleted).toBe(false);
    host.clock += 1000;
    room.alarm();
    expect(host.deleted).toBe(true);
    expect(room.preview()).toBeNull();
    expect(conns[1]!.closed).not.toBeNull();
  });
});

describe('Bots', () => {
  it('fills the empty seats with bots that play a whole hand with the people', async () => {
    const host = new FakeHost();
    const room = new Room(host);
    await room.init('K7QXRM', 'Ann', token(0));
    const conns = [];
    for (const [i, name] of ['Ann', 'Bo'].entries()) {
      const c = host.open();
      await send(room, c, { t: 'hello', v: 1, token: token(i), name });
      conns.push(c);
    }
    host.clock += 200;
    await send(room, conns[1]!, { t: 'addBots' });
    expect(conns[1]!.last('error')!.code).toBe('NOT_CREATOR');
    await send(room, conns[0]!, { t: 'addBots' });
    const seats = conns[0]!.last('view')!.table.seats;
    expect(seats.map((s) => s.bot)).toEqual([false, false, true, true]);
    expect(seats[2]!.name).toBe('Sprocket');
    expect(seats.map((s) => s.figure)).toEqual(['bear', 'fox', 'robot', 'robot']);
    expect(seats.every((s) => s.connected)).toBe(true);
    await send(room, conns[0]!, { t: 'start' });
    for (let guard = 0; guard < 5000 && room.gameState!.phase === 'hand'; guard++) {
      const s = room.gameState!;
      const human = ([0, 1] as Seat[]).find((x) => botAction(s, x));
      if (human !== undefined) {
        host.clock += 200;
        await send(room, conns[human]!, toMessage(botAction(s, human)!));
      } else if (host.alarmMs !== null) {
        host.clock += host.alarmMs;
        room.alarm();
      } else throw new Error(`Stuck in ${s.hand!.phase}`);
    }
    expect(room.gameState!.phase).toBe('scored');
  });
});

describe('Table look', () => {
  it('keeps the creator\'s world and theme on the table and shows it to everyone', async () => {
    const host = new FakeHost();
    const room = new Room(host);
    await room.init('K7QXRM', 'Ann', token(0), { world: 'watermargin', theme: 'christmas' });
    const ann = host.open();
    await send(room, ann, { t: 'hello', v: 1, token: token(0) });
    const bob = host.open();
    await send(room, bob, { t: 'hello', v: 1, token: token(1), name: 'Bob' });
    expect(bob.last('view')!.table.look).toEqual({ world: 'watermargin', theme: 'christmas' });
    await send(room, ann, { t: 'config', world: 'squad' });
    expect(bob.last('view')!.table.look).toEqual({ world: 'squad', theme: 'christmas' });
    await send(room, bob, { t: 'config', theme: 'everyday' });
    expect(bob.last('error')).toBeTruthy();
    expect(ann.last('view')!.table.look).toEqual({ world: 'squad', theme: 'christmas' });
  });
});

describe('Test mode', () => {
  it('shows every hand to every player at a table the author created as a test table', async () => {
    const { host, room, conns } = await fullTable(true);
    expect(conns[2]!.last('view')!.table.testMode).toBe(true);
    await send(room, conns[0]!, { t: 'start' });
    runDraw(host, room);
    const t = conns[2]!.last('view')!.table;
    expect(t.reveal!.hands.map((h) => h.length)).toEqual([25, 25, 25, 25]);
    expect(t.reveal!.bottom).toHaveLength(8);
    const history = await room.history(token(3));
    expect(history!.raw!.length).toBeGreaterThan(100);
  });

  it('keeps other hands hidden at a normal table', async () => {
    const { host, room, conns } = await fullTable();
    await send(room, conns[0]!, { t: 'start' });
    runDraw(host, room);
    const t = conns[2]!.last('view')!.table;
    expect(t.testMode).toBeUndefined();
    expect(t.reveal).toBeUndefined();
    expect((await room.history(token(3)))!.raw).toBeUndefined();
  });
});

describe('Deleting a table', () => {
  it('lets the author delete a table that is still being played', async () => {
    const { host, room, conns } = await fullTable();
    await send(room, conns[0]!, { t: 'start' });
    expect(room.authorDelete()).toBe(true);
    expect(host.deleted).toBe(true);
    expect(conns[1]!.closed?.code).toBe(CLOSE.UNAUTHORIZED);
    expect(room.preview()).toBeNull();
    expect(room.authorDelete()).toBe(false);
  });

  it('lets only the creator delete, and only once the table has been idle for a day', async () => {
    const { host, room, conns } = await fullTable();
    await send(room, conns[0]!, { t: 'start' });
    expect(await room.canDelete(token(0))).toBe(false); // being played
    host.clock += IDLE_DELETE_MS - 1;
    expect(await room.deleteTable(token(0))).toBe(false);
    host.clock += 1;
    expect(await room.canDelete(token(1))).toBe(false); // not the creator
    expect(await room.deleteTable(token(1))).toBe(false);
    expect(host.deleted).toBe(false);
    expect(await room.deleteTable(token(0))).toBe(true);
    expect(host.deleted).toBe(true);
    expect(conns[2]!.closed?.code).toBe(CLOSE.UNAUTHORIZED);
    expect(room.preview()).toBeNull();
  });

  it('counts a move as activity', async () => {
    const { host, room, conns } = await fullTable();
    await send(room, conns[0]!, { t: 'start' });
    host.clock += IDLE_DELETE_MS - 10;
    runDraw(host, room); // the draw is play: the clock starts again
    expect(await room.canDelete(token(0))).toBe(false);
  });

  it('lets the creator delete a finished table at once', async () => {
    const { room, conns } = await fullTable();
    await send(room, conns[0]!, { t: 'start' });
    // Playing a whole game to the end takes many hands; mark it over the way commit() does when it ends.
    (room as unknown as { meta: { status: string } }).meta.status = 'over';
    expect(await room.canDelete(token(0))).toBe(true);
    expect(await room.canDelete(token(2))).toBe(false);
  });
});

describe('Persistence', () => {
  it('rebuilds the game from the event log after the room is evicted', async () => {
    const ctx = await fullTable();
    const { host, room, conns } = ctx;
    await send(room, conns[0]!, { t: 'start' });
    await playHandWithBots(ctx);

    const revived = new Room(new FakeHost(host.storage));
    expect(revived.gameState).toEqual(room.gameState);
    expect(revived.gameState).toEqual(replay(host.storage.loadEvents(), { warningLimit: 1 }));
    expect(revived.preview()!.names).toEqual(['Ann', 'Bo', 'Cy', 'Di']);
  });

  it('refuses to create a table twice with the same code', async () => {
    const room = new Room(new FakeHost());
    expect(await room.init('K7QXRM', 'Ann', token(0))).toBe(true);
    expect(await room.init('K7QXRM', 'Bo', token(1))).toBe(false);
  });
});

describe('Table codes', () => {
  it('uses six characters without look-alikes', () => {
    for (let i = 0; i < 200; i++) expect(newCode()).toMatch(CODE_PATTERN);
    expect(CODE_PATTERN.test('K7QXR0')).toBe(false);
    expect(CODE_PATTERN.test('K7QXRI')).toBe(false);
  });
});

describe('Voice choice', () => {
  it('saves each player\'s voice on their seat for every phone to use', async () => {
    const { room, conns } = await fullTable();
    await send(room, conns[1]!, { t: 'voice', kind: 'woman', pitch: 'high' });
    expect(conns[0]!.last('view')?.table.seats[1]?.voice).toEqual({ kind: 'woman', pitch: 'high' });
    expect(conns[0]!.last('view')?.table.seats[0]?.voice).toBeUndefined();
    await send(room, conns[1]!, { t: 'voice', kind: 'robot', pitch: 'high' });
    expect(conns[1]!.last('error')?.code).toBe('BAD_MESSAGE');
  });
});

describe('Quick lines', () => {
  it('relays a ready-made line to everyone, one every two seconds per player', async () => {
    const { host, room, conns } = await fullTable();
    host.clock += 5000;
    await send(room, conns[1]!, { t: 'say', line: 3 });
    for (const c of conns) expect(c.last('said')).toEqual({ t: 'said', seat: 1, line: 3 });
    const count = () => conns[0]!.inbox.filter((m) => m.t === 'said').length;
    host.clock += 500;
    await send(room, conns[1]!, { t: 'say', line: 4 });
    expect(count()).toBe(1);
    host.clock += 2000;
    await send(room, conns[1]!, { t: 'say', line: 4 });
    expect(count()).toBe(2);
    await send(room, conns[2]!, { t: 'say', line: 99 });
    expect(conns[2]!.last('error')?.code).toBe('BAD_MESSAGE');
  });

  it('relays a thrown emoji to everyone, at most one per player every 0.7 s', async () => {
    const { room, host, conns } = await fullTable();
    await send(room, conns[2]!, { t: 'react', emoji: 5 });
    for (const c of conns) expect(c.last('reacted')).toEqual({ t: 'reacted', seat: 2, emoji: 5 });
    const count = () => conns[0]!.inbox.filter((m) => m.t === 'reacted').length;
    host.clock += 300;
    await send(room, conns[2]!, { t: 'react', emoji: 6 });
    expect(count()).toBe(1);
    host.clock += 700;
    await send(room, conns[2]!, { t: 'react', emoji: 6 });
    expect(count()).toBe(2);
    await send(room, conns[2]!, { t: 'react', emoji: 16 });
    expect(conns[2]!.last('error')?.code).toBe('BAD_MESSAGE');
  });
});
