/**
 * Seat names as the current world and language show them: in a hero world, default names become the heroes'
 * names, and in Chinese default names (figures, heroes, bots) are shown in Chinese. Names players typed stay.
 */
import type { Figure } from '@eighty-points/protocol';
import { translate, type Lang } from '../lib/i18n';
import type { WorldId } from '../lib/themes';
import { FIGURE_INFO } from './figures';
import { HEROES, heroFor } from './heroes';

type SeatLike = { seat: number; name: string | null; figure: Figure | null; bot?: boolean };

const BOT_NAMES = ['Bolt', 'Gizmo', 'Sprocket', 'Widget'];

function worldName<S extends SeatLike>(s: S, theme: WorldId): string | null {
  if (theme === 'classic' || !s.name) return s.name;
  if (s.bot) return HEROES[heroFor('robot', s.seat, theme)].name;
  if (s.figure && s.figure !== 'robot' && s.name === FIGURE_INFO[s.figure].name) return HEROES[heroFor(s.figure, undefined, theme)].name;
  return s.name;
}

const isDefault = (s: SeatLike): boolean =>
  !!s.name && (!!s.bot || BOT_NAMES.includes(s.name) || (!!s.figure && s.name === FIGURE_INFO[s.figure].name));

export function themedName<S extends SeatLike>(s: S, theme: WorldId, lang: Lang = 'en'): string | null {
  const name = worldName(s, theme);
  return name && lang === 'zh' && isDefault(s) ? translate(lang, name) : name;
}

/** The same table with seat names as the world shows them. */
export function themedSeats<T extends { seats: SeatLike[] }>(t: T, theme: WorldId, lang: Lang = 'en'): T {
  if (theme === 'classic' && lang === 'en') return t;
  return { ...t, seats: t.seats.map((s) => ({ ...s, name: themedName(s, theme, lang) })) };
}

/** A figure's name in the picker. */
export function figureLabel(f: Figure, theme: WorldId, lang: Lang = 'en'): string {
  return translate(lang, theme === 'classic' ? FIGURE_INFO[f].name : HEROES[heroFor(f, undefined, theme)].name);
}
