/**
 * The look of the app: classic, or Christmas. Christmas is on by default during the season (Dec 1 to Jan 6) and
 * can be turned off on the home screen; that choice is saved per phone for the current season only, so the
 * decorations always come down after Jan 6.
 */
import { useSyncExternalStore } from 'react';
import { getItem, setItem } from './storage';

export type Look = 'classic' | 'christmas';
const KEY = 'look';

/** Christmas season: Dec 1 to Jan 6. */
export function inSeason(d: Date): boolean {
  const m = d.getMonth();
  return m === 11 || (m === 0 && d.getDate() <= 6);
}

/** The year the current season started in (Jan 1–6 belongs to the previous December). */
const seasonYear = (d: Date) => (d.getMonth() === 0 ? d.getFullYear() - 1 : d.getFullYear());

let current: Look = inSeason(new Date()) ? 'christmas' : 'classic';
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

void getItem(KEY).then((v) => {
  const now = new Date();
  const [look, year] = (v ?? '').split(':');
  if (inSeason(now) && Number(year) === seasonYear(now) && (look === 'classic' || look === 'christmas')) {
    current = look;
    emit();
  }
}).catch(() => {});

export function setLook(look: Look): void {
  current = look;
  emit();
  void setItem(KEY, `${look}:${seasonYear(new Date())}`).catch(() => {});
}

export function useLook(): Look {
  return useSyncExternalStore(
    (l) => { listeners.add(l); return () => listeners.delete(l); },
    () => current,
    () => current,
  );
}

export const useFestive = () => useLook() === 'christmas';
