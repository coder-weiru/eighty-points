/** Seat names as the current theme shows them: in Three Kingdoms, default names become the heroes' names. */
import type { Figure } from '@eighty-points/protocol';
import type { ThemeId } from '../lib/themes';
import { FIGURE_INFO } from './figures';
import { BOT_HEROES, HEROES, heroFor } from './heroes';

type SeatLike = { seat: number; name: string | null; figure: Figure | null; bot?: boolean };

export function themedName<S extends SeatLike>(s: S, theme: ThemeId): string | null {
  if (theme !== 'threekingdoms' || !s.name) return s.name;
  if (s.bot) return HEROES[BOT_HEROES[s.seat % BOT_HEROES.length]!].name;
  if (s.figure && s.figure !== 'robot' && s.name === FIGURE_INFO[s.figure].name) return HEROES[heroFor(s.figure)].name;
  return s.name;
}

/** The same table with seat names as the theme shows them. */
export function themedSeats<T extends { seats: SeatLike[] }>(t: T, theme: ThemeId): T {
  if (theme !== 'threekingdoms') return t;
  return { ...t, seats: t.seats.map((s) => ({ ...s, name: themedName(s, theme) })) };
}

/** A figure's name in the picker. */
export function figureLabel(f: Figure, theme: ThemeId): string {
  return theme === 'threekingdoms' ? HEROES[heroFor(f)].name : FIGURE_INFO[f].name;
}
