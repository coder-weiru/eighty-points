import { describe, expect, it } from 'vitest';
import { autoTheme, inSeason, resolveTheme } from '../src/lib/themes';

describe('themes', () => {
  it('Auto picks Christmas from Dec 1 to Jan 6, Classic otherwise', () => {
    expect(inSeason(new Date(2026, 11, 1))).toBe(true);
    expect(inSeason(new Date(2027, 0, 6))).toBe(true);
    expect(inSeason(new Date(2027, 0, 7))).toBe(false);
    expect(inSeason(new Date(2026, 10, 30))).toBe(false);
    expect(autoTheme(new Date(2026, 11, 15))).toBe('christmas');
    expect(autoTheme(new Date(2026, 6, 4))).toBe('classic');
  });
  it('a chosen theme wins over the season', () => {
    expect(resolveTheme('classic', new Date(2026, 11, 25))).toBe('classic');
    expect(resolveTheme('christmas', new Date(2026, 6, 4))).toBe('christmas');
    expect(resolveTheme('auto', new Date(2026, 11, 25))).toBe('christmas');
  });
});
