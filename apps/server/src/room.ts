/**
 * One table's room, independent of the Cloudflare runtime so it can be tested in Node.
 * The Durable Object in table-room.ts adapts storage, sockets and alarms to these interfaces.
 * See docs/design/server.md.
 */
import {
  apply, botAction, decide, initialGame, redealAgreed, replay, viewFor, SEATS,
  type Action, type Event, type GameState, type Seat,
} from '@eighty-points/engine';
import {
  CLOSE, FIGURES, PROTOCOL_VERSION, SAY_INTERVAL_MS, REACT_INTERVAL_MS, historyEvent, parseClientMessage, publicEvent,
  type ClientMessage, type ErrorCode, type Figure, type VoiceChoice, type PublicEvent, type ServerMessage, type TableHistory, type TableLook, type TableStatus, type TableView,
} from '@eighty-points/protocol';

/** One card every 0.75 s (about 75 s for the draw), slow enough to notice a level card and call it. */
export const DRAW_INTERVAL_MS = 750;
/** How long a bot "thinks" before each move. */
export const BOT_DELAY_MS = 900;
/** A bot host holds the bottom this long before burying, so everyone sees the bottom being taken. */
export const BOT_BURY_DELAY_MS = 4000;
const BOT_NAMES = ['Bolt', 'Gizmo', 'Sprocket', 'Widget'] as const;
/** A creator may delete a table that has had no move or join for this long. */
export const IDLE_DELETE_MS = 24 * 60 * 60 * 1000;

export const RATE_LIMIT_PER_SECOND = 20;
/** A finished, abandoned or never-started table is deleted this long after it ended (or was created). */
export const RETENTION_MS = 365 * 24 * 60 * 60 * 1000;

export type RoomMeta = {
  code: string;
  createdAt: number;
  status: TableStatus;
  creatorSeat: Seat;
  warningLimit: 0 | 1 | 2;
  /** The creator's world and theme, shown to every player. */
  look?: TableLook;
  /** Test table, fixed when the author creates it: every player sees every hand. */
  testMode?: boolean;
  /** When the game finished or was abandoned. */
  endedAt?: number;
  /** The last move or join. Older tables go by createdAt. */
  lastActiveAt?: number;
};

export type SeatRecord = { seat: Seat; name: string; tokenHash: string; joinedAt: number; figure?: Figure | null; bot?: boolean; voice?: VoiceChoice };

/** Synchronous storage (Durable Object SQLite is synchronous). */
export interface RoomStorage {
  getMeta(): RoomMeta | null;
  setMeta(meta: RoomMeta): void;
  getSeats(): SeatRecord[];
  putSeat(record: SeatRecord): void;
  deleteSeat(seat: Seat): void;
  /** Appends events after the last stored one. */
  appendEvents(events: readonly Event[]): void;
  loadEvents(): Event[];
  transaction(fn: () => void): void;
}

/** One phone's socket. `seat` is null until a valid hello. */
export interface Conn {
  seat: Seat | null;
  send(text: string): void;
  close(code: number, reason: string): void;
}

export interface RoomHost {
  storage: RoomStorage;
  /** Open sockets, including ones restored after hibernation. */
  conns(): Conn[];
  setSeat(conn: Conn, seat: Seat): void;
  /** Deletes everything this table stored. */
  deleteAll(): void;
  /** Schedules alarm() after ms, or cancels it with null. */
  setAlarm(ms: number | null): void;
  now(): number;
  /** Hex seed of 16 random bytes. */
  randomSeed(): string;
  sha256(text: string): Promise<string>;
}

export class Room {
  private meta: RoomMeta | null;
  private seats: Map<Seat, SeatRecord>;
  /** When each seat last sent a quick line, to keep the chatter to one line every two seconds. */
  private lastSaid = new Map<Seat, number>();
  private lastReacted = new Map<Seat, number>();
  private game: GameState | null = null;
  private seq = 0;
  private rate = new WeakMap<Conn, { second: number; count: number }>();

  constructor(private host: RoomHost) {
    this.meta = host.storage.getMeta();
    this.seats = new Map(host.storage.getSeats().map((r) => [r.seat, r]));
    if (this.meta && this.meta.status !== 'lobby') {
      const events = host.storage.loadEvents();
      this.game = replay(events, { warningLimit: this.meta.warningLimit });
      this.seq = events.length;
    }
  }

  /** Read-only game state, for tests and admin replay. Never send it to a phone. */
  get gameState(): GameState | null {
    return this.game;
  }

  get exists(): boolean {
    return this.meta !== null;
  }

  /** Creates the table with its creator in seat 0. False if the code is taken. */
  async init(code: string, creatorName: string, token: string, look?: TableLook, testMode?: boolean): Promise<boolean> {
    if (this.meta) return false;
    const tokenHash = await this.host.sha256(token);
    this.meta = { code, createdAt: this.host.now(), status: 'lobby', creatorSeat: 0, warningLimit: 1, ...(look ? { look } : {}), ...(testMode ? { testMode: true } : {}) };
    const record: SeatRecord = { seat: 0, name: creatorName, tokenHash, joinedAt: this.host.now(), figure: FIGURES[0] };
    this.seats.set(0, record);
    this.host.storage.transaction(() => {
      this.host.storage.setMeta(this.meta!);
      this.host.storage.putSeat(record);
    });
    this.schedule();
    return true;
  }

  /**
   * The finished hands of this table for one seated player (the token proves the seat), or null.
   * Events after the last scored hand are left out, so the hand being played stays hidden.
   */
  async history(token: string): Promise<TableHistory | null> {
    if (!this.meta || !token) return null;
    const tokenHash = await this.host.sha256(token);
    const record = [...this.seats.values()].find((r) => !r.bot && r.tokenHash === tokenHash);
    if (!record) return null;
    const all = this.host.storage.loadEvents();
    let end = 0;
    all.forEach((e, i) => { if (e.type === 'HandScored' || e.type === 'GameWon') end = i + 1; });
    return {
      code: this.meta.code,
      you: record.seat,
      status: this.meta.status,
      ...(this.meta.look ? { look: this.meta.look } : {}),
      seats: SEATS.map((s) => {
        const r = this.seats.get(s);
        return { seat: s, name: this.nameOf(s), figure: r?.figure ?? null, ...(r?.bot ? { bot: true } : {}) };
      }),
      events: all.slice(0, end).map((e) => historyEvent(e, record.seat)),
      ...(this.meta.testMode ? { testMode: true, raw: all } : {}),
    };
  }

  /**
   * Whether this phone may delete the table: only its creator, and only once it is finished or abandoned, or has
   * had no move or join for a day. A game still being played can't be deleted.
   */
  async canDelete(token: string): Promise<boolean> {
    if (!this.meta || !token) return false;
    const creator = this.seats.get(this.meta.creatorSeat);
    if (!creator || creator.tokenHash !== (await this.host.sha256(token))) return false;
    const m = this.meta;
    if (m.status === 'over' || m.status === 'abandoned') return true;
    return this.host.now() - (m.lastActiveAt ?? m.createdAt) >= IDLE_DELETE_MS;
  }

  /** Delete the table for its creator, if allowed (see canDelete). */
  async deleteTable(token: string): Promise<boolean> {
    if (!(await this.canDelete(token))) return false;
    this.purge('Table deleted');
    return true;
  }

  /** The author removes a table in any state: players are disconnected and everything is erased. */
  authorDelete(): boolean {
    if (!this.meta) return false;
    this.purge('Table deleted');
    return true;
  }

  /** Lobby preview for the invite page. */
  preview(): { code: string; status: TableStatus; names: (string | null)[]; open: boolean; testMode?: boolean } | null {
    if (!this.meta) return null;
    const names = SEATS.map((s) => this.nameOf(s));
    return { code: this.meta.code, status: this.meta.status, names, open: this.meta.status === 'lobby' && this.seats.size < 4, ...(this.meta.testMode ? { testMode: true } : {}) };
  }

  async onMessage(conn: Conn, text: string): Promise<void> {
    if (!this.meta) return conn.close(CLOSE.UNAUTHORIZED, 'No such table');
    if (!this.withinRate(conn)) return conn.close(CLOSE.RATE, 'Too many messages');
    const msg = parseClientMessage(text);
    if (!msg) return this.error(conn, 'BAD_MESSAGE', 'That message was not understood.');
    if (conn.seat === null) {
      if (msg.t !== 'hello') return conn.close(CLOSE.UNAUTHORIZED, 'Say hello first');
      return this.hello(conn, msg);
    }
    if (msg.t === 'hello') return this.error(conn, 'BAD_MESSAGE', 'Already joined.', msg.rid);
    this.handle(conn, conn.seat, msg);
  }

  /** A socket closed. Pass the seat it held, after unseating it. */
  onClose(seat: Seat | null): void {
    if (seat === null) return;
    this.broadcast();
  }

  /** The timer: bots move first, then the draw goes on. A table past its retention is deleted. */
  alarm(): void {
    const expires = this.expiresAt();
    if (expires !== null && this.host.now() >= expires) return this.purge();
    const bot = this.botMove();
    if (bot) this.act(bot);
    else if (this.canDraw()) this.act({ type: 'drawNext' });
    this.schedule();
  }

  // ---- connection ----

  private async hello(conn: Conn, msg: Extract<ClientMessage, { t: 'hello' }>): Promise<void> {
    if (msg.v !== PROTOCOL_VERSION) {
      this.error(conn, 'UPGRADE_REQUIRED', 'Please update the app.', msg.rid);
      return conn.close(CLOSE.UPGRADE, 'Upgrade required');
    }
    const tokenHash = await this.host.sha256(msg.token);
    let record = [...this.seats.values()].find((r) => r.tokenHash === tokenHash);
    if (!record) {
      if (this.meta!.status !== 'lobby') {
        this.error(conn, 'UNAUTHORIZED', 'This game has already started.', msg.rid);
        return conn.close(CLOSE.UNAUTHORIZED, 'Game started');
      }
      const free = SEATS.find((s) => !this.seats.has(s));
      if (free === undefined) {
        this.error(conn, 'TABLE_FULL', 'This table is full.', msg.rid);
        return conn.close(CLOSE.UNAUTHORIZED, 'Table full');
      }
      record = { seat: free, name: msg.name ?? '', tokenHash, joinedAt: this.host.now(), figure: this.freeFigure() };
      this.seats.set(free, record);
      this.host.storage.putSeat(record);
      this.meta = { ...this.meta!, lastActiveAt: this.host.now() };
      this.host.storage.setMeta(this.meta);
    }
    // A newer socket for the same seat replaces the old one.
    for (const other of this.host.conns()) {
      if (other !== conn && other.seat === record.seat) {
        other.seat = null;
        other.close(CLOSE.REPLACED, 'Opened somewhere else');
      }
    }
    this.host.setSeat(conn, record.seat);
    conn.seat = record.seat;
    this.send(conn, { t: 'welcome', seat: record.seat, isCreator: record.seat === this.meta!.creatorSeat, v: PROTOCOL_VERSION });
    this.broadcast();
    this.schedule();
  }

  // ---- messages ----

  private handle(conn: Conn, seat: Seat, msg: ClientMessage): void {
    const meta = this.meta!;
    const creator = seat === meta.creatorSeat;
    switch (msg.t) {
      case 'sit': {
        if (meta.status !== 'lobby') return this.error(conn, 'NOT_NOW', 'Seats are fixed once the game starts.', msg.rid);
        if (this.seats.has(msg.seat)) return this.error(conn, 'SEAT_TAKEN', 'That seat is taken.', msg.rid);
        this.moveSeat(seat, msg.seat, conn);
        return this.broadcast();
      }
      case 'rename': {
        const record = { ...this.seats.get(seat)!, name: msg.name };
        this.seats.set(seat, record);
        this.host.storage.putSeat(record);
        return this.broadcast();
      }
      case 'voice': {
        const record = { ...this.seats.get(seat)!, voice: { kind: msg.kind, pitch: msg.pitch } };
        this.seats.set(seat, record);
        this.host.storage.putSeat(record);
        return this.broadcast();
      }
      case 'figure': {
        const mine = this.seats.get(seat)!;
        if (mine.figure === msg.figure) return;
        if ([...this.seats.values()].some((r) => r.seat !== seat && r.figure === msg.figure)) {
          return this.error(conn, 'NOT_NOW', 'Someone else picked that figure.', msg.rid);
        }
        const record = { ...mine, figure: msg.figure };
        this.seats.set(seat, record);
        this.host.storage.putSeat(record);
        return this.broadcast();
      }
      case 'addBots':
      case 'removeBots': {
        if (!creator) return this.error(conn, 'NOT_CREATOR', 'Only the table creator can add or remove bots.', msg.rid);
        if (meta.status !== 'lobby') return this.error(conn, 'NOT_NOW', 'Seats are fixed once the game starts.', msg.rid);
        if (msg.t === 'addBots') this.addBots();
        else this.removeBots();
        return this.broadcast();
      }
      case 'swap': {
        if (!creator) return this.error(conn, 'NOT_CREATOR', 'Only the table creator can swap seats.', msg.rid);
        if (meta.status !== 'lobby') return this.error(conn, 'NOT_NOW', 'Seats are fixed once the game starts.', msg.rid);
        this.swapSeats(msg.a, msg.b);
        return this.broadcast();
      }
      case 'config': {
        if (!creator) return this.error(conn, 'NOT_CREATOR', 'Only the table creator can change settings.', msg.rid);
        if (meta.status !== 'lobby') return this.error(conn, 'NOT_NOW', 'Settings are fixed once the game starts.', msg.rid);
        if (msg.warningLimit === undefined && !msg.world && !msg.theme) return this.error(conn, 'BAD_MESSAGE', 'Nothing to change.', msg.rid);
        const look: TableLook = { ...(meta.look ?? { world: 'classic', theme: 'auto' }), ...(msg.world ? { world: msg.world } : {}), ...(msg.theme ? { theme: msg.theme } : {}) };
        this.setMeta({
          ...meta,
          ...(msg.warningLimit !== undefined ? { warningLimit: msg.warningLimit } : {}),
          ...(msg.world || msg.theme ? { look } : {}),
        });
        return this.broadcast();
      }
      case 'start': {
        if (!creator) return this.error(conn, 'NOT_CREATOR', 'Only the table creator can start.', msg.rid);
        if (meta.status !== 'lobby') return this.error(conn, 'NOT_NOW', 'The game has already started.', msg.rid);
        if (this.seats.size < 4) return this.error(conn, 'NOT_NOW', 'Waiting for four players.', msg.rid);
        this.game = initialGame({ warningLimit: meta.warningLimit });
        this.setMeta({ ...meta, status: 'playing' });
        return this.startHand(conn, msg.rid);
      }
      case 'nextHand': {
        if (meta.status !== 'playing' || this.game?.phase !== 'scored') return this.error(conn, 'NOT_NOW', 'The hand is not over.', msg.rid);
        return this.startHand(conn, msg.rid);
      }
      case 'say': {
        const now = this.host.now();
        if (now - (this.lastSaid.get(seat) ?? -Infinity) < SAY_INTERVAL_MS) return;
        this.lastSaid.set(seat, now);
        for (const c of this.host.conns()) if (c.seat !== null) this.send(c, { t: 'said', seat, line: msg.line });
        return;
      }
      case 'react': {
        const now = this.host.now();
        if (now - (this.lastReacted.get(seat) ?? -Infinity) < REACT_INTERVAL_MS) return;
        this.lastReacted.set(seat, now);
        for (const c of this.host.conns()) if (c.seat !== null) this.send(c, { t: 'reacted', seat, emoji: msg.emoji });
        return;
      }
      case 'pause':
      case 'resume':
      case 'abandon': {
        if (!creator) return this.error(conn, 'NOT_CREATOR', 'Only the table creator can do that.', msg.rid);
        const next: TableStatus = msg.t === 'pause' ? 'paused' : msg.t === 'resume' ? 'playing' : 'abandoned';
        const allowed = msg.t === 'pause' ? meta.status === 'playing' : msg.t === 'resume' ? meta.status === 'paused' : meta.status !== 'over';
        if (!allowed) return this.error(conn, 'NOT_NOW', 'Not now.', msg.rid);
        this.setMeta({ ...meta, status: next, ...(next === 'abandoned' ? { endedAt: this.host.now() } : {}) });
        this.broadcast();
        this.schedule();
        return;
      }
      case 'hello':
        return;
      default: {
        if (meta.status === 'paused') return this.error(conn, 'PAUSED', 'The game is paused.', msg.rid);
        if (meta.status !== 'playing') return this.error(conn, 'NOT_NOW', 'The game is not in progress.', msg.rid);
        const action = toAction(seat, msg);
        const d = decide(this.game!, action);
        if (!d.ok) return this.error(conn, 'RULE', d.error.message, msg.rid, d.error.code);
        this.commit(d.events);
        // A redeal starts with a new shuffle once everyone has seen the rebel's cards and agreed.
        if (this.game!.phase === 'redealPending' && redealAgreed(this.game!)) this.startHand(conn);
        this.schedule();
      }
    }
  }

  private startHand(conn: Conn, rid?: string): void {
    const d = decide(this.game!, { type: 'startHand', seed: this.host.randomSeed() });
    if (!d.ok) return this.error(conn, 'RULE', d.error.message, rid, d.error.code);
    this.commit(d.events);
    this.schedule();
  }

  /** Server-driven actions (the draw timer). */
  private act(action: Action): void {
    const d = decide(this.game!, action);
    if (!d.ok) return;
    this.commit(d.events);
    if (this.game!.phase === 'redealPending' && redealAgreed(this.game!)) {
      const r = decide(this.game!, { type: 'startHand', seed: this.host.randomSeed() });
      if (r.ok) this.commit(r.events);
    }
  }

  private commit(events: readonly Event[]): void {
    if (events.length === 0) return;
    const before = this.game!;
    const after = events.reduce(apply, before);
    const now = this.host.now();
    const meta = after.phase === 'over' ? { ...this.meta!, status: 'over' as const, endedAt: now, lastActiveAt: now } : { ...this.meta!, lastActiveAt: now };
    this.host.storage.transaction(() => {
      this.host.storage.appendEvents(events);
      this.host.storage.setMeta(meta);
    });
    this.game = after;
    this.meta = meta;
    this.seq += events.length;
    this.broadcast(events[events.length - 1]);
  }

  // ---- draw timer ----

  private canDraw(): boolean {
    const h = this.game?.hand;
    if (!this.meta || this.meta.status !== 'playing' || this.game?.phase !== 'hand' || !h) return false;
    if (h.phase !== 'drawing' || h.pendingOverturn) return false;
    // Pause the draw while anyone is away, so nobody misses a chance to declare.
    return SEATS.every((s) => this.connected(s));
  }

  /** The next move a bot would make, if a bot seat has one now. */
  private botMove(): Action | null {
    if (!this.meta || this.meta.status !== 'playing' || (this.game?.phase !== 'hand' && this.game?.phase !== 'redealPending')) return null;
    for (const r of this.seats.values()) {
      if (!r.bot) continue;
      const a = botAction(this.game, r.seat);
      if (a) return a;
    }
    return null;
  }

  private schedule(): void {
    const expires = this.expiresAt();
    const bot = this.botMove();
    this.host.setAlarm(bot ? (bot.type === 'bury' ? BOT_BURY_DELAY_MS : BOT_DELAY_MS) : this.canDraw() ? DRAW_INTERVAL_MS : expires === null ? null : Math.max(0, expires - this.host.now()));
  }

  /** When this table's data should be deleted: a year after it ended, or after it was made if it never started. */
  private expiresAt(): number | null {
    const m = this.meta;
    if (!m) return null;
    if (m.status === 'over' || m.status === 'abandoned') return (m.endedAt ?? m.createdAt) + RETENTION_MS;
    if (m.status === 'lobby') return m.createdAt + RETENTION_MS;
    return null;
  }

  private purge(reason = 'Table expired'): void {
    for (const c of this.host.conns()) c.close(CLOSE.UNAUTHORIZED, reason);
    this.host.deleteAll();
    this.meta = null;
    this.seats.clear();
    this.game = null;
    this.host.setAlarm(null);
  }

  // ---- seats ----

  /** A player's name: the one they typed, or else their figure's name ("Bear"). Null for an empty seat. */
  private nameOf(seat: Seat): string | null {
    const r = this.seats.get(seat);
    if (!r) return null;
    if (r.name) return r.name;
    const f = r.figure ?? FIGURES[seat]!;
    return f[0]!.toUpperCase() + f.slice(1);
  }

  /** Seats a bot in every empty seat. Every bot is a robot, named and coloured by its seat. */
  private addBots(): void {
    const added: SeatRecord[] = [];
    for (const s of SEATS) {
      if (this.seats.has(s)) continue;
      const record: SeatRecord = { seat: s, name: BOT_NAMES[s], tokenHash: `bot:${s}`, joinedAt: this.host.now(), figure: 'robot', bot: true };
      this.seats.set(s, record);
      added.push(record);
    }
    this.host.storage.transaction(() => added.forEach((r) => this.host.storage.putSeat(r)));
  }

  private removeBots(): void {
    const bots = [...this.seats.values()].filter((r) => r.bot);
    bots.forEach((r) => this.seats.delete(r.seat));
    this.host.storage.transaction(() => bots.forEach((r) => this.host.storage.deleteSeat(r.seat)));
  }

  /** The first figure nobody at the table has. */
  private freeFigure(): Figure {
    const taken = new Set([...this.seats.values()].map((r) => r.figure));
    return FIGURES.find((f) => !taken.has(f)) ?? FIGURES[0];
  }

  private moveSeat(from: Seat, to: Seat, conn: Conn): void {
    const record = { ...this.seats.get(from)!, seat: to };
    this.seats.delete(from);
    this.seats.set(to, record);
    let meta = this.meta!;
    if (meta.creatorSeat === from) meta = { ...meta, creatorSeat: to };
    this.host.storage.transaction(() => {
      this.host.storage.deleteSeat(from);
      this.host.storage.putSeat(record);
      this.host.storage.setMeta(meta);
    });
    this.meta = meta;
    this.host.setSeat(conn, to);
    conn.seat = to;
  }

  private swapSeats(a: Seat, b: Seat): void {
    const ra = this.seats.get(a);
    const rb = this.seats.get(b);
    let meta = this.meta!;
    if (meta.creatorSeat === a) meta = { ...meta, creatorSeat: b };
    else if (meta.creatorSeat === b) meta = { ...meta, creatorSeat: a };
    this.seats.delete(a);
    this.seats.delete(b);
    if (ra) this.seats.set(b, { ...ra, seat: b });
    if (rb) this.seats.set(a, { ...rb, seat: a });
    this.host.storage.transaction(() => {
      this.host.storage.deleteSeat(a);
      this.host.storage.deleteSeat(b);
      if (ra) this.host.storage.putSeat({ ...ra, seat: b });
      if (rb) this.host.storage.putSeat({ ...rb, seat: a });
      this.host.storage.setMeta(meta);
    });
    this.meta = meta;
    const conns = this.host.conns();
    for (const c of conns) {
      if (c.seat === a) { this.host.setSeat(c, b); c.seat = b; }
      else if (c.seat === b) { this.host.setSeat(c, a); c.seat = a; }
    }
  }

  private setMeta(meta: RoomMeta): void {
    this.meta = meta;
    this.host.storage.setMeta(meta);
  }

  private connected(seat: Seat): boolean {
    if (this.seats.get(seat)?.bot) return true;
    return this.host.conns().some((c) => c.seat === seat);
  }

  // ---- output ----

  private tableView(seat: Seat): TableView {
    const meta = this.meta!;
    const view: TableView = {
      code: meta.code,
      you: seat,
      status: meta.status,
      creatorSeat: meta.creatorSeat,
      warningLimit: meta.warningLimit,
      ...(meta.look ? { look: meta.look } : {}),
      seats: SEATS.map((s) => ({ seat: s, name: this.nameOf(s), connected: this.connected(s), figure: this.seats.get(s)?.figure ?? null, bot: !!this.seats.get(s)?.bot, ...(this.seats.get(s)?.voice ? { voice: this.seats.get(s)!.voice } : {}) })),
    };
    if (this.game) view.game = viewFor(this.game, seat);
    if (meta.testMode) {
      view.testMode = true;
      const hand = this.game?.hand;
      if (hand) view.reveal = { hands: hand.hands.map((h) => [...h]), bottom: [...hand.bottom], buried: [...hand.buried] };
    }
    return view;
  }

  private broadcast(last?: Event): void {
    for (const conn of this.host.conns()) {
      if (conn.seat === null) continue;
      const msg: ServerMessage = { t: 'view', seq: this.seq, table: this.tableView(conn.seat) };
      if (last) msg.last = publicEvent(last, conn.seat) satisfies PublicEvent;
      this.send(conn, msg);
    }
  }

  private send(conn: Conn, msg: ServerMessage): void {
    try {
      conn.send(JSON.stringify(msg));
    } catch {
      // The socket is closing; its close handler will update the others.
    }
  }

  private error(conn: Conn, code: ErrorCode, message: string, rid?: string, rule?: string): void {
    const msg: ServerMessage = { t: 'error', code, message };
    if (rid !== undefined) msg.rid = rid;
    if (rule !== undefined) msg.rule = rule;
    this.send(conn, msg);
  }

  private withinRate(conn: Conn): boolean {
    const second = Math.floor(this.host.now() / 1000);
    const r = this.rate.get(conn);
    if (!r || r.second !== second) {
      this.rate.set(conn, { second, count: 1 });
      return true;
    }
    r.count++;
    return r.count <= RATE_LIMIT_PER_SECOND;
  }
}

type GameMessage = Extract<ClientMessage, { t: 'declare' | 'strengthen' | 'pass' | 'rebel' | 'agreeRedeal' | 'bury' | 'play' | 'forgive' | 'claim' }>;

function toAction(seat: Seat, msg: GameMessage): Action {
  switch (msg.t) {
    case 'declare': return { type: 'declare', seat, cardIds: msg.cardIds };
    case 'strengthen': return { type: 'strengthen', seat, cardId: msg.cardId };
    case 'bury': return { type: 'bury', seat, cardIds: msg.cardIds };
    case 'play': return { type: 'play', seat, cardIds: msg.cardIds };
    default: return { type: msg.t, seat };
  }
}
