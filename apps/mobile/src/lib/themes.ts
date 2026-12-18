/**
 * Worlds and themes, and how "Auto" picks a theme. Pure, so it can be tested.
 *
 * A world decides who sits at the table and what it looks like: figures, names, jokers, table and backdrop.
 * A theme is laid over any world: Christmas adds hats, scarves, snow and decorations; 春节 (Spring Festival) adds
 * lanterns, red scarves, 福 and falling petals; Mid-Autumn adds the full moon, rabbit ears, mooncakes and osmanthus.
 */
export const WORLDS = [
  { id: 'classic', name: 'Summer Night', emoji: '🌙' },
  { id: 'threekingdoms', name: 'Three Kingdoms', emoji: '⚔️' },
  { id: 'squad', name: 'Time-Travel Squad', emoji: '🪖' },
  { id: 'watermargin', name: 'Water Margin', emoji: '🏴' },
  { id: 'redchamber', name: 'Red Chamber', emoji: '🌸' },
  { id: 'journeywest', name: 'Journey to the West', emoji: '🐒' },
  { id: 'foursymbols', name: 'Four Symbols', emoji: '🐉' },
  { id: 'immortals', name: 'Eight Immortals', emoji: '🍑' },
  { id: 'beauties', name: 'Four Beauties', emoji: '🌺' },
  { id: 'tangpoets', name: 'Tang Poets', emoji: '🖌️' },
  { id: 'liaozhai', name: 'Strange Tales', emoji: '🏮' },
] as const;

export const THEMES = [
  { id: 'everyday', name: 'Everyday', emoji: '🌿' },
  { id: 'christmas', name: 'Christmas', emoji: '🎄' },
  { id: 'spring', name: 'Spring Festival', emoji: '🧧' },
  { id: 'midautumn', name: 'Mid-Autumn', emoji: '🥮' },
] as const;

export type WorldId = (typeof WORLDS)[number]['id'];
export type ThemeId = (typeof THEMES)[number]['id'];
export type ThemeChoice = 'auto' | ThemeId;

export const isWorld = (v: unknown): v is WorldId => WORLDS.some((w) => w.id === v);
export const isTheme = (v: unknown): v is ThemeId => THEMES.some((t) => t.id === v);

/** Christmas season: Dec 1 to Jan 6. */
export function inSeason(d: Date): boolean {
  const m = d.getMonth();
  return m === 11 || (m === 0 && d.getDate() <= 6);
}

/** Chinese New Year's Day (month is 1-based), from the lunar calendar. */
const NEW_YEAR: Record<number, [number, number]> = {
  2025: [1, 29], 2026: [2, 17], 2027: [2, 6], 2028: [1, 26], 2029: [2, 13], 2030: [2, 3],
  2031: [1, 23], 2032: [2, 11], 2033: [1, 31], 2034: [2, 19], 2035: [2, 8], 2036: [1, 28],
};
/** Mid-Autumn Festival (15th of the 8th lunar month). */
const MID_AUTUMN: Record<number, [number, number]> = {
  2025: [10, 6], 2026: [9, 25], 2027: [9, 15], 2028: [10, 3], 2029: [9, 22], 2030: [9, 12],
  2031: [10, 1], 2032: [9, 19], 2033: [9, 8], 2034: [9, 27], 2035: [9, 16], 2036: [10, 4],
};

const DAY = 86_400_000;
/** Whole days from the holiday to `d` (negative before it), or null if the year isn't in the table. */
function daysFrom(table: Record<number, [number, number]>, d: Date): number | null {
  const md = table[d.getFullYear()];
  if (!md) return null;
  const day = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  return Math.round((day - Date.UTC(d.getFullYear(), md[0] - 1, md[1])) / DAY);
}

/** 春节 season: ten days before New Year to the Lantern Festival, 14 days after. */
export function springSeason(d: Date): boolean {
  const n = daysFrom(NEW_YEAR, d);
  return n !== null && n >= -10 && n <= 14;
}

/** Mid-Autumn season: a week before the full moon to three days after. */
export function midAutumnSeason(d: Date): boolean {
  const n = daysFrom(MID_AUTUMN, d);
  return n !== null && n >= -7 && n <= 3;
}

/** What "Auto" means on a given day: Christmas, 春节 or Mid-Autumn in their seasons, Everyday otherwise. */
export function autoTheme(d: Date): ThemeId {
  if (springSeason(d)) return 'spring';
  if (midAutumnSeason(d)) return 'midautumn';
  return inSeason(d) ? 'christmas' : 'everyday';
}

export function resolveTheme(choice: ThemeChoice, d: Date): ThemeId {
  return choice === 'auto' ? autoTheme(d) : choice;
}

/**
 * Reads what earlier versions saved under "theme", when one picker held both: Classic and Christmas were
 * themes there, and Three Kingdoms was a theme too. Returns the world and theme that choice means now.
 */
export function migrateOldTheme(v: string | null): { world?: WorldId; theme?: ThemeChoice } {
  if (v === 'threekingdoms') return { world: 'threekingdoms', theme: 'auto' };
  if (v === 'classic') return { world: 'classic', theme: 'everyday' };
  if (v === 'christmas') return { world: 'classic', theme: 'christmas' };
  if (v === 'auto' || isTheme(v)) return { theme: v };
  return {};
}
