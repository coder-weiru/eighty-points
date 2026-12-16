import { describe, expect, it } from 'vitest';
import { autoTheme, inSeason, migrateOldTheme, resolveTheme } from '../src/lib/themes';

describe('themes', () => {
  it('Auto picks Christmas from Dec 1 to Jan 6, Everyday otherwise', () => {
    expect(inSeason(new Date(2026, 11, 1))).toBe(true);
    expect(inSeason(new Date(2027, 0, 6))).toBe(true);
    expect(inSeason(new Date(2027, 0, 7))).toBe(false);
    expect(inSeason(new Date(2026, 10, 30))).toBe(false);
    expect(autoTheme(new Date(2026, 11, 15))).toBe('christmas');
    expect(autoTheme(new Date(2026, 6, 4))).toBe('everyday');
  });
  it('a chosen theme wins over the season', () => {
    expect(resolveTheme('everyday', new Date(2026, 11, 25))).toBe('everyday');
    expect(resolveTheme('christmas', new Date(2026, 6, 4))).toBe('christmas');
    expect(resolveTheme('auto', new Date(2026, 11, 25))).toBe('christmas');
  });
  it('reads a choice saved before worlds and themes were split', () => {
    expect(migrateOldTheme('threekingdoms')).toEqual({ world: 'threekingdoms', theme: 'auto' });
    expect(migrateOldTheme('classic')).toEqual({ world: 'classic', theme: 'everyday' });
    expect(migrateOldTheme('christmas')).toEqual({ world: 'classic', theme: 'christmas' });
    expect(migrateOldTheme('auto')).toEqual({ theme: 'auto' });
    expect(migrateOldTheme('everyday')).toEqual({ theme: 'everyday' });
    expect(migrateOldTheme(null)).toEqual({});
  });
});

describe('worlds', () => {
  it('every world gives each figure and bot seat a hero with a name', async () => {
    const { WORLDS } = await import('../src/lib/themes');
    const { heroFor, HEROES } = await import('../src/components/heroCast');
    const figures = ['bear', 'fox', 'frog', 'bunny', 'panda', 'cat', 'owl'] as const;
    for (const w of WORLDS) {
      if (w.id === 'classic') continue;
      const people = [...figures.map((f) => heroFor(f, undefined, w.id)), ...[0, 1, 2, 3].map((s) => heroFor('robot', s, w.id))];
      expect(new Set(people).size).toBe(11);
      for (const p of people) expect(HEROES[p].name.length).toBeGreaterThan(0);
    }
  });
});
