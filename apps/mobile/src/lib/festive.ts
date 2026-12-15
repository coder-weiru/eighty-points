/** The Christmas switch for this phone, kept in the secure store (localStorage on web). See season.ts. */
import * as SecureStore from 'expo-secure-store';
import { useSyncExternalStore } from 'react';
import { Platform } from 'react-native';
import { festiveFor, type FestiveSetting } from './season';

const KEY = 'festive';

let setting: FestiveSetting = 'auto';
const listeners = new Set<() => void>();

function read(): Promise<string | null> {
  if (Platform.OS === 'web') return Promise.resolve(globalThis.localStorage?.getItem(KEY) ?? null);
  return SecureStore.getItemAsync(KEY);
}

void read()
  .then((v) => {
    if (v === 'on' || v === 'off') {
      setting = v;
      listeners.forEach((l) => l());
    }
  })
  .catch(() => {});

export function setFestive(next: FestiveSetting): void {
  setting = next;
  listeners.forEach((l) => l());
  if (Platform.OS === 'web') globalThis.localStorage?.setItem(KEY, next);
  else void SecureStore.setItemAsync(KEY, next);
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export const useFestiveSetting = (): FestiveSetting => useSyncExternalStore(subscribe, () => setting, () => setting);

/** True while the Christmas decorations are showing. */
export const useFestive = (): boolean => festiveFor(useFestiveSetting());
