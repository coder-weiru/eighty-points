import type { TableLook } from '@eighty-points/protocol';
import type { TableHistory } from '@eighty-points/protocol';
import { SERVER_URL } from './config';

export async function createTable(name: string, token: string, look?: TableLook, testKey?: string): Promise<{ code: string; seat: 0 }> {
  const r = await fetch(`${SERVER_URL}/api/tables`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ name, token, ...(look ? { look } : {}), ...(testKey ? { testMode: true, authorKey: testKey } : {}) }),
  });
  if (r.status === 403) throw new Error('Only the author can create test tables. Check the author key.');
  if (!r.ok) throw new Error('Could not create a table. Check your connection and try again.');
  return (await r.json()) as { code: string; seat: 0 };
}

export type TablePreview = { code: string; status: string; names: (string | null)[]; open: boolean; canDelete?: boolean; testMode?: boolean };

/** A table's preview. With this phone's token it also says whether this phone may delete it. */
export async function previewTable(code: string, token?: string): Promise<TablePreview | null> {
  const r = await fetch(`${SERVER_URL}/api/tables/${encodeURIComponent(code)}`, token ? { headers: { authorization: `Bearer ${token}` } } : undefined);
  if (r.status === 404) return null;
  if (!r.ok) throw new Error('Could not reach the server.');
  return (await r.json()) as TablePreview;
}

/** Delete a table this phone created, once it is finished or idle for a day. Throws with the server's reason. */
export async function deleteTable(code: string, token: string, authorKey?: string): Promise<void> {
  const headers: Record<string, string> = authorKey ? { 'x-author-key': authorKey } : { authorization: `Bearer ${token}` };
  const r = await fetch(`${SERVER_URL}/api/tables/${encodeURIComponent(code)}`, { method: 'DELETE', headers });
  if (r.ok || r.status === 404) return;
  const body = (await r.json().catch(() => null)) as { error?: string } | null;
  throw new Error(body?.error ?? 'Could not delete this table.');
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

/** Whether a key is the author's, which unlocks test tables on this phone. */
export async function checkAuthorKey(key: string): Promise<boolean> {
  const r = await fetch(`${SERVER_URL}/api/author`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ key }) });
  return r.status === 204;
}

export type AuthorTable = TablePreview & { createdAt: number };

/** Every table the server knows of, for the author (tables made before the list existed aren't in it). */
export async function listAllTables(authorKey: string): Promise<AuthorTable[]> {
  const r = await fetch(`${SERVER_URL}/api/author/tables`, { headers: { 'x-author-key': authorKey } });
  if (!r.ok) throw new Error('Could not load the tables. Check the author key.');
  return ((await r.json()) as { tables: AuthorTable[] }).tables;
}

/** Deletes every listed table, plus the extra codes given (such as this phone's own older tables). */
export async function deleteAllTables(authorKey: string, extraCodes: string[]): Promise<number> {
  const r = await fetch(`${SERVER_URL}/api/author/tables`, { method: 'DELETE', headers: { 'x-author-key': authorKey, 'content-type': 'application/json' }, body: JSON.stringify({ codes: extraCodes }) });
  if (!r.ok) throw new Error('Could not delete the tables. Check the author key.');
  return ((await r.json()) as { deleted: number }).deleted;
}
