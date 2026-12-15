/**
 * The app's theme. A player picks one on the home screen; until they do, "Auto" is used, which means the
 * seasonal theme when one is in season (Christmas from Dec 1 to Jan 6) and Classic otherwise. The choice is
 * saved per phone. To add a theme: add it to THEMES, then read `useThemeId()` where its art differs.
 */
import { useSyncExternalStore } from 'react';
import { getItem, setItem } from './storage';
import { isTheme, resolveTheme, type ThemeChoice, type ThemeId } from './themes';

export * from './themes';

const KEY = 'theme';

let choice: ThemeChoice = 'auto';
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

void getItem(KEY)
  .then((v) => {
    if (v === 'auto' || isTheme(v)) {
      choice = v;
      emit();
    }
  })
  .catch(() => {});

export function setThemeChoice(next: ThemeChoice): void {
  choice = next;
  emit();
  void setItem(KEY, next).catch(() => {});
}

/** The player's choice, including "auto". */
export function useThemeChoice(): ThemeChoice {
  return useSyncExternalStore(subscribe, () => choice, () => choice);
}

/** The theme to draw now. */
export function useThemeId(): ThemeId {
  return resolveTheme(useThemeChoice(), new Date());
}

export const useFestive = () => useThemeId() === 'christmas';
export const useThreeKingdoms = () => useThemeId() === 'threekingdoms';
