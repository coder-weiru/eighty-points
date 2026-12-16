/** The Durable Object for one table: adapts SQLite storage, hibernating WebSockets and alarms to Room. */
import { DurableObject } from 'cloudflare:workers';
import type { Event, Seat } from '@eighty-points/engine';
import type { Figure, TableLook } from '@eighty-points/protocol';
import { Room, type Conn, type RoomMeta, type RoomStorage, type SeatRecord } from './room.js';
import type { Directory } from './directory.js';

export interface Env {
  TABLES: DurableObjectNamespace<TableRoom>;
  /** The list of all tables, for the author. */
  DIRECTORY: DurableObjectNamespace<Directory>;
  /** Expo Go link to the published app, for the invite page's "Open in the app" button. Empty hides it. */
  APP_URL?: string;
  /** The author's secret (set with `wrangler secret put AUTHOR_KEY`). Only it can create test tables. Empty: nobody can. */
  AUTHOR_KEY?: string;
}

type Attachment = { seat: Seat | null };

export class TableRoom extends DurableObject<Env> {
  private room: Room;
  private conns = new WeakMap<WebSocket, Conn>();

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    const sql = ctx.storage.sql;
    sql.exec(`CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS seats (seat INTEGER PRIMARY KEY, name TEXT NOT NULL, token_hash TEXT NOT NULL, joined_at INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS events (seq INTEGER PRIMARY KEY, at INTEGER NOT NULL, type TEXT NOT NULL, body TEXT NOT NULL);`);
    // Added after the first deploy: tables created before it have no figure column yet.
    const columns = sql.exec<{ name: string }>(`PRAGMA table_info(seats)`).toArray().map((c) => c.name);
    if (!columns.includes('figure')) sql.exec(`ALTER TABLE seats ADD COLUMN figure TEXT`);
    if (!columns.includes('bot')) sql.exec(`ALTER TABLE seats ADD COLUMN bot INTEGER NOT NULL DEFAULT 0`);
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));

    const storage: RoomStorage = {
      getMeta: () => {
        const row = sql.exec<{ value: string }>(`SELECT value FROM meta WHERE key = 'room'`).toArray()[0];
        return row ? (JSON.parse(row.value) as RoomMeta) : null;
      },
      setMeta: (meta) => {
        sql.exec(`INSERT OR REPLACE INTO meta (key, value) VALUES ('room', ?)`, JSON.stringify(meta));
      },
      getSeats: () =>
        sql.exec<{ seat: number; name: string; token_hash: string; joined_at: number; figure: string | null; bot: number }>(`SELECT * FROM seats`)
          .toArray()
          .map((r): SeatRecord => ({ seat: r.seat as Seat, name: r.name, tokenHash: r.token_hash, joinedAt: r.joined_at, figure: (r.figure as Figure | null) ?? null, bot: r.bot === 1 })),
      putSeat: (r) => {
        sql.exec(`INSERT OR REPLACE INTO seats (seat, name, token_hash, joined_at, figure, bot) VALUES (?, ?, ?, ?, ?, ?)`, r.seat, r.name, r.tokenHash, r.joinedAt, r.figure ?? null, r.bot ? 1 : 0);
      },
      deleteSeat: (seat) => {
        sql.exec(`DELETE FROM seats WHERE seat = ?`, seat);
      },
      appendEvents: (events) => {
        const at = Date.now();
        for (const e of events) {
          sql.exec(`INSERT INTO events (seq, at, type, body) VALUES ((SELECT COALESCE(MAX(seq), 0) + 1 FROM events), ?, ?, ?)`, at, e.type, JSON.stringify(e));
        }
      },
      loadEvents: () => sql.exec<{ body: string }>(`SELECT body FROM events ORDER BY seq`).toArray().map((r) => JSON.parse(r.body) as Event),
      transaction: (fn) => ctx.storage.transactionSync(fn),
    };

    this.room = new Room({
      storage,
      conns: () => ctx.getWebSockets().map((ws) => this.conn(ws)),
      setSeat: (conn, seat) => {
        const ws = ctx.getWebSockets().find((w) => this.conns.get(w) === conn);
        ws?.serializeAttachment({ seat } satisfies Attachment);
      },
      // Rows only: the empty tables stay, so the code could be used again.
      deleteAll: () => {
        const code = storage.getMeta()?.code;
        if (code && env.DIRECTORY) void env.DIRECTORY.get(env.DIRECTORY.idFromName('all')).remove(code);
        sql.exec(`DELETE FROM events; DELETE FROM seats; DELETE FROM meta;`);
        void ctx.storage.deleteAlarm();
      },
      setAlarm: (ms) => {
        if (ms === null) void ctx.storage.deleteAlarm();
        else void ctx.storage.setAlarm(Date.now() + ms);
      },
      now: () => Date.now(),
      randomSeed: () => [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join(''),
      sha256: async (text) => {
        const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
        return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
      },
    });
  }

  /** RPC from the Worker. */
  init(code: string, creatorName: string, token: string, look?: TableLook, testMode?: boolean): Promise<boolean> {
    return this.room.init(code, creatorName, token, look, testMode);
  }

  /** RPC from the Worker. */
  history(token: string) {
    return this.room.history(token);
  }

  /** RPC from the Worker. */
  canDelete(token: string) {
    return this.room.canDelete(token);
  }

  /** RPC from the Worker. */
  deleteTable(token: string) {
    return this.room.deleteTable(token);
  }

  /** RPC from the Worker, after it has checked the author key. */
  authorDelete() {
    return this.room.authorDelete();
  }

  /** RPC from the Worker. */
  preview() {
    return this.room.preview();
  }

  override async fetch(request: Request): Promise<Response> {
    if (request.headers.get('Upgrade') !== 'websocket') return new Response('Expected a WebSocket', { status: 426 });
    if (!this.room.exists) return new Response('No such table', { status: 404 });
    const { 0: client, 1: server } = new WebSocketPair();
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({ seat: null } satisfies Attachment);
    return new Response(null, { status: 101, webSocket: client });
  }

  override async webSocketMessage(ws: WebSocket, message: string | ArrayBuffer): Promise<void> {
    if (typeof message !== 'string') return ws.close(1003, 'Text only');
    await this.room.onMessage(this.conn(ws), message);
  }

  override async webSocketClose(ws: WebSocket): Promise<void> {
    // The closing socket can still be listed by getWebSockets(), so unseat it first.
    const conn = this.conn(ws);
    const seat = conn.seat;
    conn.seat = null;
    try {
      ws.serializeAttachment({ seat: null } satisfies Attachment);
    } catch {
      // Already gone.
    }
    this.room.onClose(seat);
  }

  override async webSocketError(ws: WebSocket): Promise<void> {
    await this.webSocketClose(ws);
  }

  override async alarm(): Promise<void> {
    this.room.alarm();
  }

  /** One stable Conn per socket, restored from its attachment after hibernation. */
  private conn(ws: WebSocket): Conn {
    let conn = this.conns.get(ws);
    if (!conn) {
      const att = (ws.deserializeAttachment() as Attachment | null) ?? { seat: null };
      conn = {
        seat: att.seat,
        send: (text) => ws.send(text),
        close: (code, reason) => ws.close(code, reason),
      };
      this.conns.set(ws, conn);
    }
    return conn;
  }
}
