/** Connects the table screen to its room and keeps the latest view. */
import type { Seat } from '@eighty-points/engine';
import type { PublicEvent, TableView } from '@eighty-points/protocol';
import { useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { wsUrl } from './config';
import { TableConnection, type ConnectionStatus, type SocketLike } from './connection';

export type TableState = {
  status: ConnectionStatus;
  stopReason?: string;
  seat: Seat | null;
  isCreator: boolean;
  table: TableView | null;
  last: PublicEvent | null;
  error: string | null;
  /** Counts moves the server refused, so the game screen can unlock its buttons for another try. */
  rejected: number;
};

export function useTable(code: string, token: string | null, name: string | null) {
  const [state, setState] = useState<TableState>({ status: 'connecting', seat: null, isCreator: false, table: null, last: null, error: null, rejected: 0 });
  const conn = useRef<TableConnection | null>(null);

  useEffect(() => {
    if (!token || name === null) return;
    const c = new TableConnection({
      url: wsUrl(code),
      token,
      name,
      open: (url) => new WebSocket(url) as unknown as SocketLike,
      onStatus: (status, stopReason) => setState((s) => ({ ...s, status, ...(stopReason ? { stopReason } : {}) })),
      onMessage: (m) => {
        if (m.t === 'welcome') setState((s) => ({ ...s, seat: m.seat, isCreator: m.isCreator, error: null }));
        else if (m.t === 'view') setState((s) => ({ ...s, table: m.table, last: m.last ?? null, seat: m.table.you, isCreator: m.table.you === m.table.creatorSeat }));
        // A move that arrives just after the turn has passed changes nothing, so there's nothing to report.
        else if (m.t === 'error' && m.code !== 'NOT_YOUR_TURN') setState((s) => ({ ...s, error: m.message, rejected: s.rejected + 1 }));
      },
    });
    conn.current = c;
    c.start();
    const sub = AppState.addEventListener('change', (st) => st === 'active' && c.wake());
    return () => {
      sub.remove();
      c.stop();
      conn.current = null;
    };
  }, [code, token, name]);

  const send: TableConnection['send'] = (msg) => {
    setState((s) => ({ ...s, error: null }));
    return conn.current?.send(msg) ?? null;
  };
  const clearError = () => setState((s) => ({ ...s, error: null }));
  return { ...state, send, clearError };
}
