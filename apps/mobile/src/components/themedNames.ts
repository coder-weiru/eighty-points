/** Seat names as the current world shows them: in a hero world, default names become the heroes' names. */
import type { Figure } from '@eighty-points/protocol';
import type { WorldId } from '../lib/themes';
import { FIGURE_INFO } from './figures';
import { HEROES, heroFor } from './heroes';

type SeatLike = { seat: number; name: string | null; figure: Figure | null; bot?: boolean };

export function themedName<S extends SeatLike>(s: S, theme: WorldId): string | null {
  if (theme === 'classic' || !s.name) return s.name;
  if (s.bot) return HEROES[heroFor('robot', s.seat, theme)].name;
  if (s.figure && s.figure !== 'robot' && s.name === FIGURE_INFO[s.figure].name) return HEROES[heroFor(s.figure, undefined, theme)].name;
  return s.name;
}

/** The same table with seat names as the world shows them. */
export function themedSeats<T extends { seats: SeatLike[] }>(t: T, theme: WorldId): T {
  if (theme === 'classic') return t;
  return { ...t, seats: t.seats.map((s) => ({ ...s, name: themedName(s, theme) })) };
}

/** A figure's name in the picker. */
export function figureLabel(f: Figure, theme: WorldId): string {
  return theme === 'classic' ? FIGURE_INFO[f].name : HEROES[heroFor(f, undefined, theme)].name;
}
