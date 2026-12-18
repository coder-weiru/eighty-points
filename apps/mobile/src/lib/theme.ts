/**
 * World and theme. The phone's picks (home screen, saved per phone) go with each table it creates; inside a table
 * the table's own look wins (see TableLookProvider). Until they pick, the world is
 * Classic and the theme is "Auto": Christmas from Dec 1 to Jan 6, Everyday otherwise. Any world can be played
 * with any theme. To add a world: add it to WORLDS, then read `useWorld()` where its art differs, and give it
 * Christmas touches where `useFestive()` is true; 春节 and Mid-Autumn touches come from `useHoliday()`.
 */
import type { TableLook } from '@eighty-points/protocol';
import { createContext, useContext, useSyncExternalStore } from 'react';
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

/**
 * A table's own look, set by its creator. Inside a table (and its history) every player sees the table's world
 * and theme, so names and figures match on every phone; the phone's own choice only sets up new tables.
 */
const LookContext = createContext<TableLook | null>(null);
export const TableLookProvider = LookContext.Provider;

/** This phone's own picks, used for the tables it creates. */
export const usePhoneWorld = (): WorldId => useState().world;
export const usePhoneThemeChoice = (): ThemeChoice => useState().theme;
/** This phone's picks, for sending with a new table. */
export const phoneLook = (): TableLook => ({ world: state.world, theme: state.theme });

export const useWorld = (): WorldId => {
  const look = useContext(LookContext);
  const mine = useState().world;
  return look && isWorld(look.world) ? look.world : mine;
};
/** The theme choice in force, including "auto": the table's if inside one, else this phone's. */
export const useThemeChoice = (): ThemeChoice => {
  const look = useContext(LookContext);
  const mine = useState().theme;
  return look?.theme ?? mine;
};
/** The theme to draw now. */
export const useThemeId = (): ThemeId => resolveTheme(useThemeChoice(), new Date());

export const useFestive = () => useThemeId() === 'christmas';
/** 春节 or Mid-Autumn when that theme is on, else null. */
export const useHoliday = (): 'spring' | 'midautumn' | null => {
  const t = useThemeId();
  return t === 'spring' || t === 'midautumn' ? t : null;
};
export const useThreeKingdoms = () => useWorld() === 'threekingdoms';
export const useSquad = () => useWorld() === 'squad';
