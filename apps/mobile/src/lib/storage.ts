/** The device token and the list of tables this phone has joined. Secure store on phones, localStorage on web. */
import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const TOKEN_KEY = 'device_token';
const TABLES_KEY = 'tables';

export async function getItem(key: string): Promise<string | null> {
  if (Platform.OS === 'web') return globalThis.localStorage?.getItem(key) ?? null;
  return SecureStore.getItemAsync(key);
}

export async function setItem(key: string, value: string): Promise<void> {
  if (Platform.OS === 'web') return globalThis.localStorage?.setItem(key, value);
  return SecureStore.setItemAsync(key, value);
}

/** 128 random bits, created once per phone. Sent only inside hello and table creation. */
export async function deviceToken(): Promise<string> {
  const existing = await getItem(TOKEN_KEY);
  if (existing) return existing;
  const bytes = Crypto.getRandomBytes(16);
  const token = [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
  await setItem(TOKEN_KEY, token);
  return token;
}

export type SavedTable = { code: string; name: string; lastSeen: number };

export async function savedTables(): Promise<SavedTable[]> {
  try {
    return JSON.parse((await getItem(TABLES_KEY)) ?? '[]') as SavedTable[];
  } catch {
    return [];
  }
}

/** Drop a table from this phone's list (it was deleted, or expired). */
export async function forgetTable(code: string): Promise<void> {
  const rest = (await savedTables()).filter((t) => t.code !== code);
  await setItem(TABLES_KEY, JSON.stringify(rest));
}

export async function saveTable(code: string, name: string): Promise<void> {
  const rest = (await savedTables()).filter((t) => t.code !== code);
  const list = [{ code, name, lastSeen: Date.now() }, ...rest].slice(0, 10);
  await setItem(TABLES_KEY, JSON.stringify(list));
}

const AUTHOR_KEY = 'author_key';

/** The author's key, saved once this phone has been unlocked for test tables. Empty when locked. */
export async function authorKey(): Promise<string> {
  return (await getItem(AUTHOR_KEY)) ?? '';
}

export async function setAuthorKey(key: string): Promise<void> {
  await setItem(AUTHOR_KEY, key);
}
