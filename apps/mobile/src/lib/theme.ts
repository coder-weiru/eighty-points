/**
 * The player's world and theme, picked on the home screen and saved per phone. Until they pick, the world is
 * Classic and the theme is "Auto": Christmas from Dec 1 to Jan 6, Everyday otherwise. Any world can be played
 * with any theme. To add a world: add it to WORLDS, then read `useWorld()` where its art differs, and give it
 * Christmas touches where `useFestive()` is true.
 */
import { useSyncExternalStore } from 'react';
import { getItem, setItem } from './storage';
import { isWorld, migrateOldTheme, resolveTheme, type ThemeChoice, type ThemeId, type WorldId } from './themes';

export * from './themes';

const WORLD_KEY = 'world';
const THEME_KEY = 'theme';

let state: { world: WorldId; theme: ThemeChoice } = { world: 'classic', theme: 'auto' };
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

void Promise.all([getItem(WORLD_KEY), getItem(THEME_KEY)])
  .then(([w, t]) => {
    const old = migrateOldTheme(t);
    const world = isWorld(w) ? w : (old.world ?? state.world);
    const theme = old.theme ?? state.theme;
    state = { world, theme };
    emit();
    // Save in the new form, so an old "threekingdoms" theme becomes a world.
    if (!isWorld(w) || t !== theme) {
      void setItem(WORLD_KEY, world).catch(() => {});
      void setItem(THEME_KEY, theme).catch(() => {});
    }
  })
  .catch(() => {});

export function setWorld(world: WorldId): void {
  state = { ...state, world };
  emit();
  void setItem(WORLD_KEY, world).catch(() => {});
}

export function setThemeChoice(theme: ThemeChoice): void {
  state = { ...state, theme };
  emit();
  void setItem(THEME_KEY, theme).catch(() => {});
}

const read = () => state;
const useState = () => useSyncExternalStore(subscribe, read, read);

export const useWorld = (): WorldId => useState().world;
/** The player's theme choice, including "auto". */
export const useThemeChoice = (): ThemeChoice => useState().theme;
/** The theme to draw now. */
export const useThemeId = (): ThemeId => resolveTheme(useThemeChoice(), new Date());

export const useFestive = () => useThemeId() === 'christmas';
export const useThreeKingdoms = () => useWorld() === 'threekingdoms';
export const useSquad = () => useWorld() === 'squad';
