/**
 * Worlds and themes, and how "Auto" picks a theme. Pure, so it can be tested.
 *
 * A world decides who sits at the table and what it looks like: figures, names, jokers, table and backdrop.
 * A theme is laid over any world: Christmas adds hats, scarves, snow and decorations.
 */
export const WORLDS = [
  { id: 'classic', name: 'Classic', emoji: '🃏' },
  { id: 'threekingdoms', name: 'Three Kingdoms', emoji: '⚔️' },
  { id: 'squad', name: 'Time-Travel Squad', emoji: '🪖' },
  { id: 'watermargin', name: 'Water Margin', emoji: '🏴' },
  { id: 'redchamber', name: 'Red Chamber', emoji: '🌸' },
  { id: 'journeywest', name: 'Journey to the West', emoji: '🐒' },
] as const;

export const THEMES = [
  { id: 'everyday', name: 'Everyday', emoji: '🌿' },
  { id: 'christmas', name: 'Christmas', emoji: '🎄' },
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

/** What "Auto" means on a given day. */
export function autoTheme(d: Date): ThemeId {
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
