import type { Event, Seat } from '@eighty-points/engine';
import type { ServerMessage } from '@eighty-points/protocol';
import { Room, type Conn, type RoomHost, type RoomMeta, type RoomStorage, type SeatRecord } from '../src/room.js';

export function memoryStorage(): RoomStorage & { events: Event[] } {
  let meta: RoomMeta | null = null;
  const seats = new Map<Seat, SeatRecord>();
  const store = {
    events: [] as Event[],
    getMeta: () => meta && { ...meta },
    setMeta: (m: RoomMeta) => { meta = { ...m }; },
    getSeats: () => [...seats.values()].map((r) => ({ ...r })),
    putSeat: (r: SeatRecord) => { seats.set(r.seat, { ...r }); },
    deleteSeat: (s: Seat) => { seats.delete(s); },
    appendEvents: (events: readonly Event[]) => { store.events.push(...structuredClone(events)); },
    loadEvents: () => structuredClone(store.events),
    transaction: (fn: () => void) => fn(),
  };
  return store;
}

export class FakeConn implements Conn {
  seat: Seat | null = null;
  inbox: ServerMessage[] = [];
  closed: { code: number; reason: string } | null = null;
  constructor(private host: FakeHost) {}
  send(text: string) {
    if (this.closed) throw new Error('closed');
    this.inbox.push(JSON.parse(text) as ServerMessage);
  }
  close(code: number, reason: string) {
    this.closed = { code, reason };
    this.host.sockets.delete(this);
  }
  last<T extends ServerMessage['t']>(t: T): Extract<ServerMessage, { t: T }> | undefined {
    return [...this.inbox].reverse().find((m) => m.t === t) as Extract<ServerMessage, { t: T }> | undefined;
  }
}

export class FakeHost implements RoomHost {
  sockets = new Set<FakeConn>();
  alarmMs: number | null = null;
  clock = 1_000_000;
  seedCounter = 0;
  constructor(public storage: RoomStorage = memoryStorage()) {}
  conns() { return [...this.sockets]; }
  setSeat(conn: Conn, seat: Seat) { conn.seat = seat; }
  setAlarm(ms: number | null) { this.alarmMs = ms; }
  deleted = false;
  deleteAll() { this.deleted = true; }
  now() { return this.clock; }
  randomSeed() { return (++this.seedCounter).toString(16).padStart(32, 'a'); }
  async sha256(text: string) {
    const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  open(): FakeConn {
    const c = new FakeConn(this);
    this.sockets.add(c);
    return c;
  }
}

export const token = (n: number) => `device-token-${n}`.padEnd(24, 'x');

/** A room with a created table and four seated players (seat i has token(i)). */
export async function fullTable(testMode = false) {
  const host = new FakeHost();
  const room = new Room(host);
  await room.init('K7QXRM', 'Ann', token(0), undefined, testMode);
  const conns: FakeConn[] = [];
  for (const [i, name] of ['Ann', 'Bo', 'Cy', 'Di'].entries()) {
    const c = host.open();
    await room.onMessage(c, JSON.stringify({ t: 'hello', v: 1, token: token(i), name }));
    conns.push(c);
  }
  return { host, room, conns };
}

export const send = (room: Room, conn: Conn, msg: object) => room.onMessage(conn, JSON.stringify(msg));

/** Fires the draw alarm until it stops. */
export function runDraw(host: FakeHost, room: Room) {
  for (let i = 0; i < 200 && host.alarmMs !== null; i++) {
    host.clock += host.alarmMs;
    room.alarm();
  }
}
