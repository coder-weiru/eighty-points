import type { TableLook } from '@eighty-points/protocol';
import type { TableHistory } from '@eighty-points/protocol';
import { SERVER_URL } from './config';

export async function createTable(name: string, token: string, look?: TableLook): Promise<{ code: string; seat: 0 }> {
  const r = await fetch(`${SERVER_URL}/api/tables`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ name, token, ...(look ? { look } : {}) }),
  });
  if (!r.ok) throw new Error('Could not create a table. Check your connection and try again.');
  return (await r.json()) as { code: string; seat: 0 };
}

export type TablePreview = { code: string; status: string; names: (string | null)[]; open: boolean };

export async function previewTable(code: string): Promise<TablePreview | null> {
  const r = await fetch(`${SERVER_URL}/api/tables/${encodeURIComponent(code)}`);
  if (r.status === 404) return null;
  if (!r.ok) throw new Error('Could not reach the server.');
  return (await r.json()) as TablePreview;
}

/** Codes are shown as "K7Q XRM"; accept any spacing or case. */
export const normalizeCode = (input: string) => input.replace(/[\s-]/g, '').toUpperCase();

/** The table's finished hands, for a player seated there. The token goes in a header, not the URL. */
export async function fetchHistory(code: string, token: string): Promise<TableHistory | null> {
  const r = await fetch(`${SERVER_URL}/api/tables/${encodeURIComponent(code)}/history`, {
    headers: { authorization: `Bearer ${token}` },
  });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error('Could not reach the server.');
  return (await r.json()) as TableHistory;
}
