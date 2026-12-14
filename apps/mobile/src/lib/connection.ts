/**
 * One table's WebSocket: sends hello, reconnects with backoff, and stops on fatal close codes.
 * Runtime-free (the socket factory and timers are injected) so it can be tested in Node.
 */
import { CLOSE, PROTOCOL_VERSION, type ClientMessage, type ServerMessage } from '@eighty-points/protocol';

export const BACKOFF_MS = [500, 1000, 2000, 5000, 10000];

export interface SocketLike {
  send(data: string): void;
  close(code?: number, reason?: string): void;
  onopen: (() => void) | null;
  onmessage: ((e: { data: unknown }) => void) | null;
  onclose: ((e: { code: number; reason: string }) => void) | null;
}

export type ConnectionStatus = 'connecting' | 'open' | 'reconnecting' | 'stopped';

export type ConnectionOptions = {
  url: string;
  token: string;
  /** Sent only the first time, to claim a seat. */
  name?: string;
  open: (url: string) => SocketLike;
  onMessage: (m: ServerMessage) => void;
  onStatus: (s: ConnectionStatus, reason?: string) => void;
  setTimeout?: (fn: () => void, ms: number) => unknown;
  clearTimeout?: (handle: unknown) => void;
};

type Outgoing = ClientMessage extends infer M ? (M extends { t: 'hello' } ? never : Omit<M, 'rid'>) : never;

const FATAL = new Set<number>([CLOSE.UNAUTHORIZED, CLOSE.UPGRADE, CLOSE.REPLACED]);

export class TableConnection {
  private socket: SocketLike | null = null;
  private attempt = 0;
  private timer: unknown = null;
  private stopped = false;
  private nextRid = 1;
  private seated = false;

  constructor(private o: ConnectionOptions) {}

  start(): void {
    this.stopped = false;
    this.connect();
  }

  stop(): void {
    this.stopped = true;
    if (this.timer !== null) (this.o.clearTimeout ?? clearTimeout)(this.timer as never);
    this.timer = null;
    const s = this.socket;
    this.socket = null;
    s?.close(1000, 'bye');
    this.o.onStatus('stopped');
  }

  /** Reconnect now, for example when the app returns to the foreground. */
  wake(): void {
    if (this.stopped || this.socket) return;
    if (this.timer !== null) (this.o.clearTimeout ?? clearTimeout)(this.timer as never);
    this.timer = null;
    this.connect();
  }

  /** Sends a game or lobby message. Returns its request id, or null if offline. */
  send(msg: Outgoing): string | null {
    if (!this.socket || !this.seated) return null;
    const rid = String(this.nextRid++);
    this.socket.send(JSON.stringify({ ...msg, rid }));
    return rid;
  }

  private connect(): void {
    this.o.onStatus(this.attempt === 0 ? 'connecting' : 'reconnecting');
    const s = this.o.open(this.o.url);
    this.socket = s;
    s.onopen = () => {
      const hello: ClientMessage = { t: 'hello', v: PROTOCOL_VERSION, token: this.o.token };
      if (this.o.name) hello.name = this.o.name;
      s.send(JSON.stringify(hello));
    };
    s.onmessage = (e) => {
      if (typeof e.data !== 'string') return;
      let m: ServerMessage;
      try {
        m = JSON.parse(e.data) as ServerMessage;
      } catch {
        return;
      }
      if (m.t === 'welcome') {
        this.attempt = 0;
        this.seated = true;
        this.o.onStatus('open');
      }
      this.o.onMessage(m);
    };
    s.onclose = (e) => {
      if (this.socket !== s) return;
      this.socket = null;
      this.seated = false;
      if (this.stopped) return;
      if (FATAL.has(e.code)) {
        this.stopped = true;
        this.o.onStatus('stopped', e.reason);
        return;
      }
      const delay = BACKOFF_MS[Math.min(this.attempt, BACKOFF_MS.length - 1)]!;
      this.attempt++;
      this.o.onStatus('reconnecting');
      this.timer = (this.o.setTimeout ?? setTimeout)(() => {
        this.timer = null;
        if (!this.stopped) this.connect();
      }, delay);
    };
  }
}
