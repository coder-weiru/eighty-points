/** The themes and how "Auto" picks one. Pure, so it can be tested. */
export const THEMES = [
  { id: 'classic', name: 'Classic', emoji: '🃏' },
  { id: 'christmas', name: 'Christmas', emoji: '🎄' },
  { id: 'threekingdoms', name: 'Three Kingdoms', emoji: '⚔️' },
] as const;

export type ThemeId = (typeof THEMES)[number]['id'];
export type ThemeChoice = 'auto' | ThemeId;

export const isTheme = (v: unknown): v is ThemeId => THEMES.some((t) => t.id === v);

/** Christmas season: Dec 1 to Jan 6. */
export function inSeason(d: Date): boolean {
  const m = d.getMonth();
  return m === 11 || (m === 0 && d.getDate() <= 6);
}

/** What "Auto" means on a given day. */
export function autoTheme(d: Date): ThemeId {
  return inSeason(d) ? 'christmas' : 'classic';
}

export function resolveTheme(choice: ThemeChoice, d: Date): ThemeId {
  return choice === 'auto' ? autoTheme(d) : choice;
}
